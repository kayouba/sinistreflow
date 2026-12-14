package com.kayouba.sinistreflow.sinistre;

/**
 * Types de sinistres. Un contrat couvre une partie de ces types : ce sont ses garanties.
 */
public enum TypeSinistre {
    COLLISION("Collision"),
    BRIS_DE_GLACE("Bris de glace"),
    VOL("Vol"),
    DEGAT_DES_EAUX("Dégât des eaux"),
    INCENDIE("Incendie"),
    CATASTROPHE_NATURELLE("Catastrophe naturelle");

    /** Libellé utilisé dans les messages d'erreur renvoyés à l'utilisateur. */
    private final String libelle;

    TypeSinistre(String libelle) {
        this.libelle = libelle;
    }

    public String getLibelle() {
        return libelle;
    }
}
