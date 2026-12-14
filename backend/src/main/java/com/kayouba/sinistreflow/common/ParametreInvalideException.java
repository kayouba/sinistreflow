package com.kayouba.sinistreflow.common;

/** Paramètre de requête refusé par l'application (ex. tri sur un champ non autorisé). Renvoyée en 400. */
public class ParametreInvalideException extends MetierException {

    public ParametreInvalideException(String message) {
        super("DONNEES_INVALIDES", message);
    }
}
