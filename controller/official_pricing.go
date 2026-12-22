package controller

import (
	"context"
	"fmt"
	"io"
	"math"
	"net/http"
	"strings"
	"sync/atomic"
	"time"

	"github.com/QuantumNous/new-api/common"
)

const officialPricingURL = officialRatioPresetBaseURL + "/llm-metadata/api/newapi/ratio_config-v1-base.json"
const officialPricingRedisKey = "newapi:official-pricing:v1"
const officialPricingRefreshInterval = 6 * time.Hour

// OfficialPricingSnapshot is immutable after publication. Model names are exact.
type OfficialPricingSnapshot struct {
	Prices    map[string]map[string]any `json:"prices"`
	UpdatedAt time.Time                 `json:"updated_at"`
	Source    string                    `json:"source"`
}

var officialPricingSnapshot atomic.Pointer[OfficialPricingSnapshot]

// GetOfficialPricing never waits for Redis or the remote preset.
func GetOfficialPricing() OfficialPricingSnapshot {
	if snapshot := officialPricingSnapshot.Load(); snapshot != nil {
		return *snapshot
	}
	return OfficialPricingSnapshot{}
}

func parseOfficialPricing(data []byte, now time.Time) (OfficialPricingSnapshot, error) {
	var response struct {
		Success bool                      `json:"success"`
		Data    map[string]map[string]any `json:"data"`
	}
	if err := common.Unmarshal(data, &response); err != nil {
		return OfficialPricingSnapshot{}, err
	}
	if !response.Success || len(response.Data) == 0 {
		return OfficialPricingSnapshot{}, fmt.Errorf("empty or unsuccessful official pricing response")
	}
	prices := make(map[string]map[string]any)
	for _, field := range pricingSyncFields {
		for name, value := range response.Data[field] {
			if strings.TrimSpace(name) == "" {
				return OfficialPricingSnapshot{}, fmt.Errorf("empty model name")
			}
			if numericPricingSyncFields[field] {
				number, ok := value.(float64)
				if !ok || math.IsNaN(number) || math.IsInf(number, 0) || number < 0 {
					return OfficialPricingSnapshot{}, fmt.Errorf("invalid %s for %s", field, name)
				}
			} else if _, ok := value.(string); !ok {
				return OfficialPricingSnapshot{}, fmt.Errorf("invalid %s for %s", field, name)
			}
			if prices[name] == nil {
				prices[name] = make(map[string]any)
			}
			prices[name][field] = value
		}
	}
	if len(prices) == 0 {
		return OfficialPricingSnapshot{}, fmt.Errorf("official pricing has no recognized prices")
	}
	return OfficialPricingSnapshot{Prices: prices, UpdatedAt: now.UTC(), Source: officialPricingURL}, nil
}

func publishOfficialPricing(snapshot OfficialPricingSnapshot) {
	old := officialPricingSnapshot.Load()
	if old == nil || snapshot.UpdatedAt.After(old.UpdatedAt) {
		officialPricingSnapshot.Store(&snapshot)
	}
}

func loadOfficialPricingFromRedis(ctx context.Context) {
	if !common.RedisEnabled || common.RDB == nil {
		return
	}
	data, err := common.RDB.Get(ctx, officialPricingRedisKey).Bytes()
	if err != nil {
		return
	}
	var snapshot OfficialPricingSnapshot
	if common.Unmarshal(data, &snapshot) != nil || len(snapshot.Prices) == 0 || snapshot.UpdatedAt.IsZero() || snapshot.Source != officialPricingURL {
		return
	}
	publishOfficialPricing(snapshot)
}

func refreshOfficialPricing(ctx context.Context, client *http.Client, endpoint string) error {
	request, err := http.NewRequestWithContext(ctx, http.MethodGet, endpoint, nil)
	if err != nil {
		return err
	}
	response, err := client.Do(request)
	if err != nil {
		return err
	}
	defer response.Body.Close()
	if response.StatusCode != http.StatusOK {
		return fmt.Errorf("official pricing HTTP status %d", response.StatusCode)
	}
	data, err := io.ReadAll(io.LimitReader(response.Body, maxRatioConfigBytes+1))
	if err != nil {
		return err
	}
	if len(data) > maxRatioConfigBytes {
		return fmt.Errorf("official pricing response too large")
	}
	snapshot, err := parseOfficialPricing(data, time.Now())
	if err != nil {
		return err
	}
	publishOfficialPricing(snapshot)
	if common.RedisEnabled && common.RDB != nil {
		encoded, err := common.Marshal(snapshot)
		if err != nil {
			return err
		}
		if err := common.RDB.Set(ctx, officialPricingRedisKey, encoded, 0).Err(); err != nil {
			return err
		}
	}
	return nil
}

// StartOfficialPricingSync retains the last good data on network or Redis failure.
func StartOfficialPricingSync(ctx context.Context) {
	client := &http.Client{Timeout: 15 * time.Second}
	go func() {
		run := func() {
			loadCtx, cancel := context.WithTimeout(ctx, 5*time.Second)
			loadOfficialPricingFromRedis(loadCtx)
			cancel()
			refreshCtx, cancel := context.WithTimeout(ctx, 20*time.Second)
			defer cancel()
			if err := refreshOfficialPricing(refreshCtx, client, officialPricingURL); err != nil {
				common.SysError(common.LogText("official pricing refresh failed: %s", err.Error()))
			}
		}
		run()
		ticker := time.NewTicker(officialPricingRefreshInterval)
		defer ticker.Stop()
		for {
			select {
			case <-ctx.Done():
				return
			case <-ticker.C:
				run()
			}
		}
	}()
}
