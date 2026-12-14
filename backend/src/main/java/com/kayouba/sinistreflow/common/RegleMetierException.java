package com.kayouba.sinistreflow.common;

/**
 * Requête bien formée mais refusée par une règle de gestion
 * (contrat inactif, garantie non couverte...). Renvoyée en 422.
 */
public class RegleMetierException extends MetierException {

    public RegleMetierException(String code, String message) {
        super(code, message);
    }
}
