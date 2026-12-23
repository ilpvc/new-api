package controller

import (
	"errors"
	"net/http"
	"net/url"
	"strings"

	"github.com/QuantumNous/new-api/common"
	"github.com/QuantumNous/new-api/middleware"
	"github.com/QuantumNous/new-api/model"
	"github.com/QuantumNous/new-api/service"
	"github.com/QuantumNous/new-api/setting/system_setting"
	"github.com/gin-gonic/gin"
)

func CreateMagpieDevice(c *gin.Context) {
	deviceCode, userCode, err := model.CreateMagpieDeviceFlow()
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "server_error"})
		return
	}
	base := strings.TrimRight(system_setting.ServerAddress, "/")
	c.JSON(http.StatusOK, gin.H{"device_code": deviceCode, "user_code": userCode, "verification_uri": base + "/magpie/authorize?user_code=" + url.QueryEscape(userCode), "interval": 5, "expires_in": 600})
}

func ApproveMagpieDevice(c *gin.Context) {
	identity, ok := requireBrowserSession(c)
	if !ok {
		return
	}
	var request struct {
		UserCode string `json:"user_code"`
	}
	if common.DecodeJson(c.Request.Body, &request) != nil || len(request.UserCode) != 12 {
		c.JSON(http.StatusBadRequest, gin.H{"success": false, "code": "INVALID_DEVICE_CODE"})
		return
	}
	context, err := common.Marshal(service.MagpieDeviceApproveContext{UserCode: request.UserCode})
	if err != nil {
		c.Status(http.StatusInternalServerError)
		return
	}
	if middleware.RequireSecurityProof(c, service.VerificationOperation{Scope: service.VerificationScopeMagpieDeviceApprove, Context: context}) == nil {
		return
	}
	if err := model.ApproveMagpieDevice(request.UserCode, identity); err != nil {
		if errors.Is(err, model.ErrAuthFlowInvalid) || errors.Is(err, model.ErrMagpieSlowDown) || errors.Is(err, model.ErrUserSessionInactive) {
			c.JSON(http.StatusBadRequest, gin.H{"success": false, "code": "INVALID_DEVICE_CODE"})
		} else {
			c.JSON(http.StatusInternalServerError, gin.H{"success": false, "code": "AUTH_INTERNAL_ERROR"})
		}
		return
	}
	recordUserSecurityAudit(c, identity.UserID, "magpie.device.approve", map[string]any{})
	common.ApiSuccess(c, nil)
}

func PollMagpieDevice(c *gin.Context) {
	var request struct {
		DeviceCode string `json:"device_code"`
	}
	if common.DecodeJson(c.Request.Body, &request) != nil || len(request.DeviceCode) != 43 {
		c.JSON(http.StatusBadRequest, gin.H{"error": "invalid_grant"})
		return
	}
	key, err := model.PollMagpieDevice(request.DeviceCode)
	if err != nil {
		code := "invalid_grant"
		switch {
		case errors.Is(err, model.ErrMagpiePending):
			code = "authorization_pending"
		case errors.Is(err, model.ErrMagpieSlowDown):
			code = "slow_down"
		case errors.Is(err, model.ErrAuthFlowExpired):
			code = "expired_token"
		case errors.Is(err, model.ErrMagpieTokenLimit):
			code = "token_limit"
		case !errors.Is(err, model.ErrAuthFlowInvalid) && !errors.Is(err, model.ErrAuthFlowConsumed) && !errors.Is(err, model.ErrUserSessionInactive):
			c.JSON(http.StatusInternalServerError, gin.H{"error": "server_error"})
			return
		}
		c.JSON(http.StatusBadRequest, gin.H{"error": code})
		return
	}
	c.JSON(http.StatusOK, gin.H{"api_key": key, "token_type": "Bearer"})
}

func RevokeMagpieDevice(c *gin.Context) {
	if err := model.RevokeMagpieDevice(c.GetInt("id"), c.GetInt("token_id"), c.GetString("token_key")); err != nil {
		if errors.Is(err, model.ErrAuthFlowInvalid) {
			c.JSON(http.StatusForbidden, gin.H{"success": false})
			return
		}
		c.JSON(http.StatusInternalServerError, gin.H{"success": false})
		return
	}
	recordUserSecurityAudit(c, c.GetInt("id"), "magpie.device.revoke", map[string]any{"token_id": c.GetInt("token_id")})
	c.JSON(http.StatusOK, gin.H{"success": true})
}

func GetMagpieAgentDefaults(c *gin.Context) {
	c.JSON(http.StatusOK, gin.H{"agents": model.MagpieAgentDefaults()})
}
