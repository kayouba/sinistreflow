package com.kayouba.sinistreflow.sinistre.dto;

import com.kayouba.sinistreflow.sinistre.StatutSinistre;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

/**
 * Corps de POST /api/sinistres/{id}/transitions.
 * Le commentaire est facultatif ici : il n'est obligatoire que pour un refus, règle vérifiée par le service.
 */
public record TransitionRequest(
        @NotNull(message = "Le nouveau statut est obligatoire")
        StatutSinistre statut,

        @Size(max = 1000, message = "Le commentaire ne doit pas dépasser 1000 caractères")
        String commentaire) {
}
