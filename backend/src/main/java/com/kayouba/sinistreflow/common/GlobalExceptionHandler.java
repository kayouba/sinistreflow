package com.kayouba.sinistreflow.common;

import jakarta.servlet.http.HttpServletRequest;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.data.mapping.PropertyReferenceException;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.http.converter.HttpMessageNotReadableException;
import org.springframework.web.bind.MethodArgumentNotValidException;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.RestControllerAdvice;
import org.springframework.web.method.annotation.MethodArgumentTypeMismatchException;
import org.springframework.web.servlet.resource.NoResourceFoundException;

import java.time.Clock;
import java.time.Instant;
import java.util.stream.Collectors;

/**
 * Transforme toutes les exceptions en une réponse JSON uniforme (ErreurResponse).
 * Les controllers et services lèvent des exceptions, ils ne construisent jamais de réponse d'erreur.
 */
@RestControllerAdvice
public class GlobalExceptionHandler {

    private static final Logger log = LoggerFactory.getLogger(GlobalExceptionHandler.class);

    private final Clock clock;

    public GlobalExceptionHandler(Clock clock) {
        this.clock = clock;
    }

    @ExceptionHandler(RessourceIntrouvableException.class)
    public ResponseEntity<ErreurResponse> introuvable(RessourceIntrouvableException e, HttpServletRequest requete) {
        return reponse(HttpStatus.NOT_FOUND, e.getCode(), e.getMessage(), requete);
    }

    @ExceptionHandler(TransitionInterditeException.class)
    public ResponseEntity<ErreurResponse> transitionInterdite(TransitionInterditeException e, HttpServletRequest requete) {
        return reponse(HttpStatus.CONFLICT, e.getCode(), e.getMessage(), requete);
    }

    @ExceptionHandler(RegleMetierException.class)
    public ResponseEntity<ErreurResponse> regleMetier(RegleMetierException e, HttpServletRequest requete) {
        return reponse(HttpStatus.UNPROCESSABLE_ENTITY, e.getCode(), e.getMessage(), requete);
    }

    /** Échec de Bean Validation sur un @RequestBody @Valid : on liste les champs en erreur. */
    @ExceptionHandler(MethodArgumentNotValidException.class)
    public ResponseEntity<ErreurResponse> validation(MethodArgumentNotValidException e, HttpServletRequest requete) {
        String message = e.getBindingResult().getFieldErrors().stream()
                .map(erreur -> erreur.getField() + " : " + erreur.getDefaultMessage())
                .sorted()
                .collect(Collectors.joining(" ; "));
        return reponse(HttpStatus.BAD_REQUEST, "DONNEES_INVALIDES", message, requete);
    }

    /** JSON mal formé, ou valeur inconnue pour une énumération (ex. "statut": "PAYE"). */
    @ExceptionHandler(HttpMessageNotReadableException.class)
    public ResponseEntity<ErreurResponse> corpsIllisible(HttpMessageNotReadableException e, HttpServletRequest requete) {
        return reponse(HttpStatus.BAD_REQUEST, "DONNEES_INVALIDES",
                "Le corps de la requête est illisible ou contient une valeur inconnue.", requete);
    }

    /** Paramètre d'URL du mauvais type (ex. /api/sinistres/abc ou ?statut=PAYE). */
    @ExceptionHandler(MethodArgumentTypeMismatchException.class)
    public ResponseEntity<ErreurResponse> parametreInvalide(MethodArgumentTypeMismatchException e, HttpServletRequest requete) {
        return reponse(HttpStatus.BAD_REQUEST, "DONNEES_INVALIDES",
                "Valeur invalide pour le paramètre « " + e.getName() + " » : " + e.getValue(), requete);
    }

    /** Tri demandé sur un champ qui n'existe pas (ex. ?sort=inconnu). */
    @ExceptionHandler(PropertyReferenceException.class)
    public ResponseEntity<ErreurResponse> triInvalide(PropertyReferenceException e, HttpServletRequest requete) {
        return reponse(HttpStatus.BAD_REQUEST, "DONNEES_INVALIDES",
                "Tri impossible sur le champ « " + e.getPropertyName() + " ».", requete);
    }

    /** URL qui ne correspond à aucun endpoint. */
    @ExceptionHandler(NoResourceFoundException.class)
    public ResponseEntity<ErreurResponse> urlInconnue(NoResourceFoundException e, HttpServletRequest requete) {
        return reponse(HttpStatus.NOT_FOUND, "RESSOURCE_INTROUVABLE", "Aucune ressource à cette adresse.", requete);
    }

    /** Filet de sécurité : erreur imprévue. Le détail va dans les logs, jamais dans la réponse. */
    @ExceptionHandler(Exception.class)
    public ResponseEntity<ErreurResponse> erreurImprevue(Exception e, HttpServletRequest requete) {
        log.error("Erreur imprévue sur {}", requete.getRequestURI(), e);
        return reponse(HttpStatus.INTERNAL_SERVER_ERROR, "ERREUR_INTERNE",
                "Une erreur inattendue est survenue.", requete);
    }

    private ResponseEntity<ErreurResponse> reponse(HttpStatus status, String code, String message,
                                                   HttpServletRequest requete) {
        ErreurResponse corps = new ErreurResponse(status.value(), code, message,
                Instant.now(clock), requete.getRequestURI());
        return ResponseEntity.status(status).body(corps);
    }
}
