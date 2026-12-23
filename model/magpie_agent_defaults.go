package model

import (
	"maps"
	"slices"
	"strings"

	"github.com/QuantumNous/new-api/common"
)

// These are Magpie's canonical built-in Agent IDs. Agent instances inside WSL
// or custom directories share their canonical Agent's default model.
var magpieAgentDefaultKeys = strings.Fields(`
claude cc-haha claude-desktop claude-science codex gemini agy dim antigravity
opencode openchamber mimocode deveco pi stepcode mothx penguin aside omo
prime-agent mu feynman goose cursor cursor-local zed vscode vscode-insiders
vscodium zoo-code copilot-jetbrains air air-ide copilot copilot-app crush dsh
dsh-desktop ds-bot reasonix commandcode fx omp devin hermes morph kimi qwen
muse oi empryo nanobot miniq paimon ante astrbot qwenpaw openclaw jcode vibe
bub minimax-code droid cline qoder qoder-cn grok kigi grok-app zcode workbuddy
workbuddy-ai codebuddy pencil infinitary paseo openpencil openbot craft-agents
obsidian tuanjie-cowork newmax popagent pi-desktop liveagent raycast tinycast
wox juggler nextai-translator deeptutor kirocrew t3code orca openmausbot avibe
kun nowledge-mem hanako atomcode open-code-review snow alma shelley cindy
aionui cherrystudio lody
`)

var magpieAgentDefaultKeySet = func() map[string]struct{} {
	keys := make(map[string]struct{}, len(magpieAgentDefaultKeys))
	for _, key := range magpieAgentDefaultKeys {
		keys[key] = struct{}{}
	}
	return keys
}()

var magpieAgentDefaultAliases = map[string]string{
	"antigravity-app": "antigravity",
	"antigravity-cli": "agy",
	"agy-app":         "antigravity",
	"cc":              "claude",
	"claude-app":      "claude-desktop",
	"claude-code":     "claude",
	"craft":           "craft-agents",
	"craft-agent":     "craft-agents",
	"craftagents":     "craft-agents",
	"cursor-agent":    "cursor",
	"factory":         "droid",
	"factory-droid":   "droid",
	"gemini-cli":      "gemini",
	"gh-copilot":      "copilot",
	"kimi-cli":        "kimi",
	"kimi-code":       "kimi",
	"muse-code":       "muse",
	"musecode":        "muse",
	"oh-my-pi":        "omp",
	"pen-dev":         "pencil",
	"pen.dev":         "pencil",
	"pendev":          "pencil",
	"qwen-cli":        "qwen",
	"qwen-code":       "qwen",
	"z-code":          "zcode",
}

func normalizeMagpieAgentDefaultKey(key string) (string, bool) {
	canonical := strings.ToLower(strings.TrimSpace(key))
	if index := strings.IndexAny(canonical, "@#"); index >= 0 {
		canonical = canonical[:index]
	}
	if alias, ok := magpieAgentDefaultAliases[canonical]; ok {
		canonical = alias
	}
	_, ok := magpieAgentDefaultKeySet[canonical]
	return canonical, ok
}

func normalizeMagpieAgentDefaultModel(value string) string {
	value = strings.TrimSpace(value)
	if len(value) >= len("ajam/") && strings.EqualFold(value[:len("ajam/")], "ajam/") {
		value = strings.TrimSpace(value[len("ajam/"):])
	}
	if len(value) >= 4 && strings.EqualFold(value[len(value)-4:], "[1m]") {
		value = value[:len(value)-4]
	}
	return strings.TrimSpace(value)
}

func normalizeMagpieAgentDefaultModels(value string) []string {
	value = strings.TrimSpace(value)
	if value == "" {
		return nil
	}

	rawModels := []string{value}
	if strings.HasPrefix(value, "[") {
		var storedModels []string
		if err := common.UnmarshalJsonStr(value, &storedModels); err == nil {
			rawModels = storedModels
		}
	}

	models := make([]string, 0, len(rawModels))
	seen := make(map[string]struct{}, len(rawModels))
	for _, rawModel := range rawModels {
		modelName := normalizeMagpieAgentDefaultModel(rawModel)
		if modelName == "" {
			continue
		}
		if _, exists := seen[modelName]; exists {
			continue
		}
		seen[modelName] = struct{}{}
		models = append(models, modelName)
	}
	return models
}

func serializeMagpieAgentDefaultModels(models []string) string {
	if models == nil {
		models = []string{}
	}
	encoded, err := common.Marshal(models)
	if err != nil {
		return "[]"
	}
	return string(encoded)
}

// NormalizeMagpieAgentDefaultOption canonicalizes an Agent default-model-list
// option. The stored value is a JSON string array. Legacy single-model values
// are converted to one-element arrays. ok is false for ordinary options so
// existing arbitrary option keys continue to be accepted by the generic
// option APIs.
func NormalizeMagpieAgentDefaultOption(key, value string) (normalizedKey, normalizedValue string, ok bool) {
	canonical, ok := normalizeMagpieAgentDefaultKey(key)
	if !ok {
		return "", "", false
	}
	return canonical, serializeMagpieAgentDefaultModels(normalizeMagpieAgentDefaultModels(value)), true
}

// MagpieAgentDefaultKeys returns the canonical built-in Agent IDs accepted as
// Agent default-model option keys.
func MagpieAgentDefaultKeys() []string {
	return slices.Clone(magpieAgentDefaultKeys)
}

// MagpieAgentDefaults returns the configured default enabled-model lists,
// without adding built-in model defaults. Empty and non-canonical values are
// omitted.
func MagpieAgentDefaults() map[string][]string {
	defaults := make(map[string][]string)
	common.OptionMapRWMutex.RLock()
	for _, key := range magpieAgentDefaultKeys {
		models := normalizeMagpieAgentDefaultModels(common.OptionMap[key])
		if len(models) > 0 {
			defaults[key] = models
		}
	}
	common.OptionMapRWMutex.RUnlock()
	return defaults
}

func normalizeMagpieAgentDefaultOptions(values map[string]string) map[string]string {
	if len(values) == 0 {
		return values
	}
	normalized := maps.Clone(values)
	for key, value := range values {
		if canonical, modelList, ok := NormalizeMagpieAgentDefaultOption(key, value); ok {
			delete(normalized, key)
			normalized[canonical] = modelList
		}
	}
	return normalized
}
