package controller

import (
	"fmt"
	"net/http"
	"net/http/httptest"
	"testing"

	"github.com/QuantumNous/new-api/common"
	"github.com/QuantumNous/new-api/model"
	"github.com/QuantumNous/new-api/service"
	"github.com/gin-gonic/gin"
	"github.com/stretchr/testify/assert"
	"github.com/stretchr/testify/require"
)

func TestMagpieDeviceApprovalRequiresBoundProof(t *testing.T) {
	_, identity := setupSecurityEnrollmentTest(t)
	t.Cleanup(func() {
		connection, err := model.LOG_DB.DB()
		if err == nil {
			_ = connection.Close()
		}
	})
	_, userCode, err := model.CreateMagpieDeviceFlow()
	require.NoError(t, err)
	body := fmt.Sprintf(`{"user_code":%q}`, userCode)
	response := securityEnrollmentRequest(http.MethodPost, "/api/magpie/device/approve", body, "", identity, ApproveMagpieDevice)
	assert.Equal(t, http.StatusForbidden, response.Code)
	assert.Contains(t, response.Body.String(), "SECURITY_PROOF_REQUIRED")
	operation := service.VerificationOperation{Scope: service.VerificationScopeMagpieDeviceApprove, Context: []byte(body)}
	proof := issueSecurityEnrollmentProof(t, identity, operation, service.VerificationMethodPassword)
	response = securityEnrollmentRequest(http.MethodPost, "/api/magpie/device/approve", body, proof, identity, ApproveMagpieDevice)
	assert.Equal(t, http.StatusOK, response.Code)
	assert.Contains(t, response.Body.String(), `"success":true`)
	response = securityEnrollmentRequest(http.MethodPost, "/api/magpie/device/approve", body, proof, identity, ApproveMagpieDevice)
	assert.Equal(t, http.StatusForbidden, response.Code)
}

func TestGetMagpieAgentDefaultsReturnsOnlyConfiguredCanonicalAgents(t *testing.T) {
	common.OptionMapRWMutex.Lock()
	oldOptions := common.OptionMap
	common.OptionMap = map[string]string{
		"claude":    `[" ajam/claude-opus-5-5 ", "claude-sonnet-5-5"]`,
		"codex":     " ajam/gpt-6.3-astra ",
		"kimi":      "[]",
		"Unrelated": "value",
	}
	common.OptionMapRWMutex.Unlock()
	t.Cleanup(func() {
		common.OptionMapRWMutex.Lock()
		common.OptionMap = oldOptions
		common.OptionMapRWMutex.Unlock()
	})

	gin.SetMode(gin.TestMode)
	recorder := httptest.NewRecorder()
	context, _ := gin.CreateTestContext(recorder)
	context.Request = httptest.NewRequest(http.MethodGet, "/api/magpie/agent-defaults", nil)

	GetMagpieAgentDefaults(context)

	require.Equal(t, http.StatusOK, recorder.Code)
	assert.JSONEq(t, `{"agents":{"claude":["claude-opus-5-5","claude-sonnet-5-5"],"codex":["gpt-6.3-astra"]}}`, recorder.Body.String())
}
