package model

import (
	"errors"
	"strings"
	"time"

	"github.com/QuantumNous/new-api/common"
	"github.com/QuantumNous/new-api/setting/operation_setting"
	"gorm.io/gorm"
)

const MagpieDevicePurpose = "magpie_device"

var (
	ErrMagpiePending    = errors.New("authorization_pending")
	ErrMagpieSlowDown   = errors.New("slow_down")
	ErrMagpieTokenLimit = errors.New("token_limit")
)

type magpieDevicePayload struct {
	Approved bool                `json:"approved"`
	Identity AuthSessionIdentity `json:"identity"`
	LastPoll int64               `json:"last_poll"`
}

type MagpieDeviceGrant struct {
	TokenId   int `gorm:"primaryKey"`
	UserId    int `gorm:"not null;index"`
	CreatedAt time.Time
}

func MagpieUserCodeHash(code string) string {
	return common.GenerateHMACWithKey([]byte("magpie-user-code-v1:"+common.SessionSecret), code)
}

func CreateMagpieDeviceFlow() (string, string, error) {
	userCode, err := common.GenerateRandomCharsKey(12)
	if err != nil {
		return "", "", err
	}
	payload, err := common.Marshal(magpieDevicePayload{})
	if err != nil {
		return "", "", err
	}
	deviceCode, _, err := CreateAuthFlow(AuthFlowCreate{Purpose: MagpieDevicePurpose, Provider: MagpieUserCodeHash(userCode), Payload: string(payload), ExpiresAt: time.Now().Add(10 * time.Minute)})
	return deviceCode, userCode, err
}

func ApproveMagpieDevice(userCode string, identity AuthSessionIdentity) error {
	if len(userCode) != 12 {
		return ErrAuthFlowInvalid
	}
	return DB.Transaction(func(tx *gorm.DB) error {
		if err := ValidateAuthSessionWithTx(tx, identity); err != nil {
			return err
		}
		var flow AuthFlow
		err := tx.Where("purpose = ? AND provider = ? AND consumed_at IS NULL AND expires_at > ?", MagpieDevicePurpose, MagpieUserCodeHash(userCode), time.Now()).First(&flow).Error
		if errors.Is(err, gorm.ErrRecordNotFound) {
			return ErrAuthFlowInvalid
		}
		if err != nil {
			return err
		}
		var payload magpieDevicePayload
		if common.UnmarshalJsonStr(flow.Payload, &payload) != nil || payload.Approved {
			return ErrAuthFlowInvalid
		}
		payload.Approved, payload.Identity = true, identity
		updated, err := common.Marshal(payload)
		if err != nil {
			return err
		}
		result := tx.Model(&AuthFlow{}).Where("id = ? AND payload = ? AND consumed_at IS NULL AND expires_at > ?", flow.Id, flow.Payload, time.Now()).Update("payload", string(updated))
		if result.Error != nil {
			return result.Error
		}
		if result.RowsAffected != 1 {
			return ErrMagpieSlowDown
		}
		return nil
	})
}

func PollMagpieDevice(deviceCode string) (string, error) {
	match := AuthFlowMatch{Purpose: MagpieDevicePurpose}
	flow, err := GetAuthFlow(deviceCode, match)
	if err != nil {
		return "", err
	}
	var payload magpieDevicePayload
	if common.UnmarshalJsonStr(flow.Payload, &payload) != nil {
		return "", ErrAuthFlowInvalid
	}
	if time.Now().Unix()-payload.LastPoll < 5 {
		return "", ErrMagpieSlowDown
	}
	payload.LastPoll = time.Now().Unix()
	updated, err := common.Marshal(payload)
	if err != nil {
		return "", err
	}
	changed, err := UpdateAuthFlowPayload(deviceCode, match, flow.Payload, string(updated))
	if err != nil {
		return "", err
	}
	if !changed {
		return "", ErrMagpieSlowDown
	}
	if !payload.Approved {
		return "", ErrMagpiePending
	}
	key, err := common.GenerateKey()
	if err != nil {
		return "", err
	}
	_, err = ConsumeAuthFlowWithAction(deviceCode, match, func(tx *gorm.DB, claimed *AuthFlow) error {
		var confirmed magpieDevicePayload
		if common.UnmarshalJsonStr(claimed.Payload, &confirmed) != nil || !confirmed.Approved {
			return ErrAuthFlowInvalid
		}
		if err := ValidateAuthSessionWithTx(tx, confirmed.Identity); err != nil {
			return err
		}
		var count int64
		if err := tx.Model(&Token{}).Where("user_id = ?", confirmed.Identity.UserID).Count(&count).Error; err != nil {
			return err
		}
		if count >= int64(operation_setting.GetMaxUserTokens()) {
			return ErrMagpieTokenLimit
		}
		token := Token{UserId: confirmed.Identity.UserID, Name: "Magpie", Key: key, Status: common.TokenStatusEnabled, CreatedTime: common.GetTimestamp(), AccessedTime: common.GetTimestamp(), ExpiredTime: -1, UnlimitedQuota: true, AllowUserQuotaQuery: true}
		if err := tx.Create(&token).Error; err != nil {
			return err
		}
		return tx.Create(&MagpieDeviceGrant{TokenId: token.Id, UserId: token.UserId}).Error
	})
	if err != nil {
		return "", err
	}
	return "sk-" + strings.TrimPrefix(key, "sk-"), nil
}

func RevokeMagpieDevice(userID, tokenID int, key string) error {
	if cacheErr := invalidateTokenCacheForMutation(key); cacheErr != nil {
		return cacheErr
	}
	return DB.Transaction(func(tx *gorm.DB) error {
		result := tx.Where("token_id = ? AND user_id = ?", tokenID, userID).Delete(&MagpieDeviceGrant{})
		if result.Error != nil {
			return result.Error
		}
		if result.RowsAffected != 1 {
			return ErrAuthFlowInvalid
		}
		result = tx.Where("id = ? AND user_id = ?", tokenID, userID).Delete(&Token{})
		if result.Error != nil {
			return result.Error
		}
		if result.RowsAffected != 1 {
			return ErrAuthFlowInvalid
		}
		return nil
	})
}
