package model

import (
	"strings"
	"testing"
	"time"

	"github.com/QuantumNous/new-api/common"
	"github.com/stretchr/testify/assert"
	"github.com/stretchr/testify/require"
)

func TestMagpieDeviceAuthorizationLifecycle(t *testing.T) {
	truncateTables(t)
	require.NoError(t, DB.AutoMigrate(&MagpieDeviceGrant{}))
	t.Cleanup(func() { DB.Exec("DELETE FROM magpie_device_grants") })
	createUserSessionTestUser(t, 401, 1)
	session := UserSession{SID: "magpie-test-session", UserID: 401, Version: 1, UserAuthVersion: 1, Status: UserSessionStatusActive, RefreshHash: "hash", ExpiresAt: time.Now().Add(time.Hour).Unix()}
	require.NoError(t, DB.Create(&session).Error)
	identity := AuthSessionIdentity{UserID: 401, SessionID: session.SID, UserAuthVersion: 1, SessionVersion: 1}
	deviceCode, userCode, err := CreateMagpieDeviceFlow()
	require.NoError(t, err)
	assert.Len(t, deviceCode, 43)
	assert.Len(t, userCode, 12)
	_, err = PollMagpieDevice(deviceCode)
	assert.ErrorIs(t, err, ErrMagpiePending)
	_, err = PollMagpieDevice(deviceCode)
	assert.ErrorIs(t, err, ErrMagpieSlowDown)
	require.NoError(t, ApproveMagpieDevice(userCode, identity))
	assert.ErrorIs(t, ApproveMagpieDevice(userCode, identity), ErrAuthFlowInvalid)
	flow, err := GetAuthFlow(deviceCode, AuthFlowMatch{Purpose: MagpieDevicePurpose})
	require.NoError(t, err)
	var payload magpieDevicePayload
	require.NoError(t, common.UnmarshalJsonStr(flow.Payload, &payload))
	payload.LastPoll = 0
	encoded, err := common.Marshal(payload)
	require.NoError(t, err)
	changed, err := UpdateAuthFlowPayload(deviceCode, AuthFlowMatch{Purpose: MagpieDevicePurpose}, flow.Payload, string(encoded))
	require.NoError(t, err)
	require.True(t, changed)
	key, err := PollMagpieDevice(deviceCode)
	require.NoError(t, err)
	assert.True(t, strings.HasPrefix(key, "sk-"))
	_, err = PollMagpieDevice(deviceCode)
	assert.ErrorIs(t, err, ErrAuthFlowConsumed)
	token, err := GetTokenByKey(strings.TrimPrefix(key, "sk-"), false)
	require.NoError(t, err)
	assert.Equal(t, 401, token.UserId)
	assert.True(t, token.UnlimitedQuota)
	var grant MagpieDeviceGrant
	require.NoError(t, DB.First(&grant, "token_id = ?", token.Id).Error)
	require.NoError(t, RevokeMagpieDevice(token.UserId, token.Id, token.Key))
	assert.Error(t, DB.First(&grant, "token_id = ?", token.Id).Error)
	_, err = GetTokenByKey(token.Key, false)
	assert.Error(t, err)
}

func TestMagpieDeviceExpiredAndRevokedSession(t *testing.T) {
	truncateTables(t)
	require.NoError(t, DB.AutoMigrate(&MagpieDeviceGrant{}))
	createUserSessionTestUser(t, 402, 1)
	session := UserSession{SID: "magpie-expired-session", UserID: 402, Version: 1, UserAuthVersion: 1, Status: UserSessionStatusActive, RefreshHash: "hash", ExpiresAt: time.Now().Add(time.Hour).Unix()}
	require.NoError(t, DB.Create(&session).Error)
	identity := AuthSessionIdentity{UserID: 402, SessionID: session.SID, UserAuthVersion: 1, SessionVersion: 1}
	deviceCode, userCode, err := CreateMagpieDeviceFlow()
	require.NoError(t, err)
	require.NoError(t, ApproveMagpieDevice(userCode, identity))
	require.NoError(t, DB.Model(&UserSession{}).Where("sid = ?", session.SID).Update("status", UserSessionStatusRevoked).Error)
	_, err = PollMagpieDevice(deviceCode)
	assert.ErrorIs(t, err, ErrUserSessionInactive)
	flow, err := GetAuthFlow(deviceCode, AuthFlowMatch{Purpose: MagpieDevicePurpose})
	require.NoError(t, err)
	require.NoError(t, DB.Model(&AuthFlow{}).Where("id = ?", flow.Id).Update("expires_at", time.Now().Add(-time.Second)).Error)
	_, err = PollMagpieDevice(deviceCode)
	assert.ErrorIs(t, err, ErrAuthFlowExpired)
}

func TestMagpieDeviceCannotRevokeOtherTokens(t *testing.T) {
	truncateTables(t)
	createUserSessionTestUser(t, 403, 1)
	token := Token{UserId: 403, Name: "normal", Key: "normal-key", Status: common.TokenStatusEnabled, UnlimitedQuota: true, ExpiredTime: -1}
	require.NoError(t, DB.Create(&token).Error)
	assert.ErrorIs(t, RevokeMagpieDevice(token.UserId, token.Id, token.Key), ErrAuthFlowInvalid)
	_, err := GetTokenByKey(token.Key, false)
	assert.NoError(t, err)
}

func TestMagpieAgentDefaultOptionsNormalizeAndRead(t *testing.T) {
	require.NoError(t, DB.AutoMigrate(&Option{}))
	t.Cleanup(func() {
		DB.Where("`key` IN ?", []string{"claude", "codex", "kimi"}).Delete(&Option{})
	})

	common.OptionMapRWMutex.Lock()
	oldOptions := common.OptionMap
	common.OptionMap = map[string]string{"UnrelatedSetting": "keep"}
	common.OptionMapRWMutex.Unlock()
	t.Cleanup(func() {
		common.OptionMapRWMutex.Lock()
		common.OptionMap = oldOptions
		common.OptionMapRWMutex.Unlock()
	})

	require.NoError(t, UpdateOption(" Claude@wsl:Ubuntu ", " ajam/claude-opus-5-5[1m] "))
	var saved Option
	require.NoError(t, DB.First(&saved, "`key` = ?", "claude").Error)
	assert.JSONEq(t, `["claude-opus-5-5"]`, saved.Value)
	assert.Equal(t, map[string][]string{"claude": {"claude-opus-5-5"}}, MagpieAgentDefaults())

	require.NoError(t, UpdateOption("codex", `[" ajam/gpt-6.3-astra[1m] ", "gpt-6.3-astra", "", "gpt-6.3-mini"]`))
	var savedCodex Option
	require.NoError(t, DB.First(&savedCodex, "`key` = ?", "codex").Error)
	assert.JSONEq(t, `["gpt-6.3-astra","gpt-6.3-mini"]`, savedCodex.Value)
	assert.Equal(t, map[string][]string{
		"claude": {"claude-opus-5-5"},
		"codex":  {"gpt-6.3-astra", "gpt-6.3-mini"},
	}, MagpieAgentDefaults())

	require.NoError(t, UpdateOption("kimi", "  "))
	var savedKimi Option
	require.NoError(t, DB.First(&savedKimi, "`key` = ?", "kimi").Error)
	assert.JSONEq(t, `[]`, savedKimi.Value)
	assert.NotContains(t, MagpieAgentDefaults(), "kimi")

	require.NoError(t, UpdateOptionsBulk(map[string]string{"KIMI#profile": `[" AJAM/kimi-k3 ", "kimi-k3"]`}))
	assert.Equal(t, map[string][]string{
		"claude": {"claude-opus-5-5"},
		"codex":  {"gpt-6.3-astra", "gpt-6.3-mini"},
		"kimi":   {"kimi-k3"},
	}, MagpieAgentDefaults())
	assert.Contains(t, MagpieAgentDefaultKeys(), "opencode")
	assert.NotContains(t, MagpieAgentDefaults(), "UnrelatedSetting")
}
