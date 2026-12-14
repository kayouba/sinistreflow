package com.kayouba.sinistreflow.sinistre.dto;

import com.kayouba.sinistreflow.sinistre.TypeSinistre;
import jakarta.validation.constraints.Digits;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Positive;
import jakarta.validation.constraints.Size;

import java.math.BigDecimal;
import java.time.LocalDate;

/**
 * Corps de POST /api/sinistres. Bean Validation contrôle la forme des données (400) ;
 * les règles métier (contrat actif, période, garantie) sont vérifiées par DeclarationService (422).
 */
public record DeclarationRequest(
        @NotNull(message = "Le contrat est obligatoire")
        Long contratId,

        @NotNull(message = "Le type de sinistre est obligatoire")
        TypeSinistre type,

        @NotNull(message = "La date de survenance est obligatoire")
        LocalDate dateSurvenance,

        @NotBlank(message = "Le lieu est obligatoire")
        @Size(max = 255, message = "Le lieu ne doit pas dépasser 255 caractères")
        String lieu,

        @NotBlank(message = "La description est obligatoire")
        @Size(max = 2000, message = "La description ne doit pas dépasser 2000 caractères")
        String description,

        @NotNull(message = "Le montant estimé est obligatoire")
        @Positive(message = "Le montant estimé doit être supérieur à 0")
        @Digits(integer = 10, fraction = 2, message = "Le montant estimé doit avoir au plus 2 décimales")
        BigDecimal montantEstime) {
}
