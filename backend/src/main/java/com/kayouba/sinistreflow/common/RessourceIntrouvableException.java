package com.kayouba.sinistreflow.common;

/** Renvoyée en 404. */
public class RessourceIntrouvableException extends MetierException {

    public RessourceIntrouvableException(String code, String message) {
        super(code, message);
    }
}
