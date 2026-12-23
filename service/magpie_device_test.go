package service

import (
	"testing"

	"github.com/stretchr/testify/assert"
	"github.com/stretchr/testify/require"
)

func TestMagpieDeviceApprovalProofBindsUserCode(t *testing.T) {
	first, err := BindVerificationOperation(VerificationOperation{Scope: VerificationScopeMagpieDeviceApprove, Context: []byte(`{"user_code":"123456789012"}`)})
	require.NoError(t, err)
	second, err := BindVerificationOperation(VerificationOperation{Scope: VerificationScopeMagpieDeviceApprove, Context: []byte(`{"user_code":"123456789013"}`)})
	require.NoError(t, err)
	assert.NotEqual(t, first.ContextHash, second.ContextHash)
	for _, context := range []string{`{}`, `{"user_code":"short"}`, `{"user_code":"123456789012","extra":true}`} {
		_, err := BindVerificationOperation(VerificationOperation{Scope: VerificationScopeMagpieDeviceApprove, Context: []byte(context)})
		assert.ErrorIs(t, err, ErrVerificationContextInvalid)
	}
}
