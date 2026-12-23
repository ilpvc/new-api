package controller

import (
	"fmt"
	"net/http"
	"testing"

	"github.com/QuantumNous/new-api/model"
	"github.com/QuantumNous/new-api/service"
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
