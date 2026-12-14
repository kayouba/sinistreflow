package com.kayouba.sinistreflow.common;

import java.time.Instant;

/** Format unique de toutes les réponses d'erreur de l'API. */
public record ErreurResponse(int status, String code, String message, Instant timestamp, String path) {
}
