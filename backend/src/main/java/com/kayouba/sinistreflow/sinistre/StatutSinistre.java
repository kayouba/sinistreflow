package com.kayouba.sinistreflow.sinistre;

/**
 * Statuts d'un dossier de sinistre. Les transitions autorisées entre ces statuts
 * sont définies à un seul endroit : SinistreWorkflow.
 */
public enum StatutSinistre {
    DECLARE("Déclaré"),
    EN_INSTRUCTION("En instruction"),
    EXPERTISE("Expertise"),
    ACCEPTE("Accepté"),
    REFUSE("Refusé"),
    INDEMNISE("Indemnisé"),
    CLOS("Clos");

    /** Libellé utilisé dans les messages d'erreur renvoyés à l'utilisateur. */
    private final String libelle;

    StatutSinistre(String libelle) {
        this.libelle = libelle;
    }

    public String getLibelle() {
        return libelle;
    }
}
