package com.kayouba.sinistreflow.sinistre;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.FetchType;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;

import java.time.LocalDateTime;

/**
 * Une ligne de traçabilité : qui a fait passer le dossier de quel statut à quel statut, quand et pourquoi.
 * Une ligne n'est jamais modifiée après sa création (pas de setter).
 */
@Entity
public class HistoriqueStatut {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "sinistre_id")
    private Sinistre sinistre;

    /** Vide pour la première ligne : la déclaration elle-même. */
    @Enumerated(EnumType.STRING)
    private StatutSinistre ancienStatut;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private StatutSinistre nouveauStatut;

    @Column(nullable = false)
    private String auteur;

    @Column(length = 1000)
    private String commentaire;

    @Column(nullable = false)
    private LocalDateTime date;

    protected HistoriqueStatut() {
    }

    HistoriqueStatut(Sinistre sinistre, StatutSinistre ancienStatut, StatutSinistre nouveauStatut,
                     String auteur, String commentaire, LocalDateTime date) {
        this.sinistre = sinistre;
        this.ancienStatut = ancienStatut;
        this.nouveauStatut = nouveauStatut;
        this.auteur = auteur;
        this.commentaire = commentaire;
        this.date = date;
    }

    public Long getId() {
        return id;
    }

    public Sinistre getSinistre() {
        return sinistre;
    }

    public StatutSinistre getAncienStatut() {
        return ancienStatut;
    }

    public StatutSinistre getNouveauStatut() {
        return nouveauStatut;
    }

    public String getAuteur() {
        return auteur;
    }

    public String getCommentaire() {
        return commentaire;
    }

    public LocalDateTime getDate() {
        return date;
    }
}
