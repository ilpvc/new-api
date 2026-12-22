package controller

import (
	"context"
	"net/http"
	"net/http/httptest"
	"testing"
	"time"

	"github.com/QuantumNous/new-api/common"
	"github.com/alicebob/miniredis/v2"
	"github.com/go-redis/redis/v8"
	"github.com/stretchr/testify/assert"
	"github.com/stretchr/testify/require"
)

func TestOfficialPricingRefreshAndRestore(t *testing.T) {
	previousEnabled, previousRedis := common.RedisEnabled, common.RDB
	previousSnapshot := officialPricingSnapshot.Load()
	t.Cleanup(func() {
		common.RedisEnabled, common.RDB = previousEnabled, previousRedis
		officialPricingSnapshot.Store(previousSnapshot)
	})
	server := miniredis.RunT(t)
	common.RedisEnabled = true
	common.RDB = redis.NewClient(&redis.Options{Addr: server.Addr()})
	t.Cleanup(func() { _ = common.RDB.Close() })
	officialPricingSnapshot.Store(nil)
	body := `{"success":true,"data":{"model_ratio":{"model-a":1.5},"billing_mode":{"model-b":"tiered_expr"},"billing_expr":{"model-b":"tier(\"base\", p * 1)"}}}`
	upstream := httptest.NewServer(http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) { _, _ = w.Write([]byte(body)) }))
	defer upstream.Close()
	require.NoError(t, refreshOfficialPricing(context.Background(), upstream.Client(), upstream.URL))
	initial := GetOfficialPricing()
	assert.Equal(t, float64(1.5), initial.Prices["model-a"]["model_ratio"])
	assert.Equal(t, "tiered_expr", initial.Prices["model-b"]["billing_mode"])
	require.NotZero(t, initial.UpdatedAt)
	body = `{"success":true,"data":{"model_ratio":{"model-a":-1}}}`
	require.Error(t, refreshOfficialPricing(context.Background(), upstream.Client(), upstream.URL))
	assert.Equal(t, initial, GetOfficialPricing())
	officialPricingSnapshot.Store(nil)
	loadOfficialPricingFromRedis(context.Background())
	assert.Equal(t, initial, GetOfficialPricing())
}

func TestOfficialPricingRejectsInvalidResponses(t *testing.T) {
	for _, input := range []string{`{}`, `{"success":true,"data":{}}`, `{"success":true,"data":{"model_ratio":{"x":"bad"}}}`} {
		_, err := parseOfficialPricing([]byte(input), time.Now())
		assert.Error(t, err)
	}
}
