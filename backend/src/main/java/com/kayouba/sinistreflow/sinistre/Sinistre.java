package com.kayouba.sinistreflow.sinistre;

import com.kayouba.sinistreflow.contrat.Contrat;
import jakarta.persistence.CascadeType;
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
import jakarta.persistence.OneToMany;
import jakarta.persistence.OrderBy;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;

/**
 * Dossier de sinistre déclaré par un sociétaire sur l'un de ses contrats.
 */
@Entity
public class Sinistre {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    /** Référence lisible (SIN-2026-000042), attribuée juste après le premier enregistrement. */
    @Column(unique = true, length = 20)
    private String reference;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "contrat_id")
    private Contrat contrat;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private TypeSinistre type;

    @Column(nullable = false)
    private LocalDate dateSurvenance;

    @Column(nullable = false)
    private LocalDate dateDeclaration;

    @Column(nullable = false)
    private String lieu;

    @Column(nullable = false, length = 2000)
    private String description;

    /** Montant du dommage estimé par le sociétaire. */
    @Column(nullable = false, precision = 12, scale = 2)
    private BigDecimal montantEstime;

    /** Calculé lors du passage au statut INDEMNISE, vide avant. */
    @Column(precision = 12, scale = 2)
    private BigDecimal montantIndemnise;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private StatutSinistre statut;

    @Column(nullable = false)
    private boolean declarationTardive;

    /**
     * Historique des statuts, du plus ancien au plus récent.
     * cascade ALL : enregistrer le sinistre enregistre aussi ses nouvelles lignes d'historique.
     */
    @OneToMany(mappedBy = "sinistre", cascade = CascadeType.ALL, orphanRemoval = true)
    @OrderBy("date ASC, id ASC")
    private List<HistoriqueStatut> historique = new ArrayList<>();

    protected Sinistre() {
    }

    /**
     * Crée un sinistre au statut DECLARE, avec sa première ligne d'historique.
     * La déclaration est faite par le titulaire du contrat.
     */
    public Sinistre(Contrat contrat, TypeSinistre type, LocalDate dateSurvenance, String lieu,
                    String description, BigDecimal montantEstime, boolean declarationTardive,
                    LocalDateTime declareLe) {
        this.contrat = contrat;
        this.type = type;
        this.dateSurvenance = dateSurvenance;
        this.dateDeclaration = declareLe.toLocalDate();
        this.lieu = lieu;
        this.description = description;
        this.montantEstime = montantEstime;
        this.declarationTardive = declarationTardive;
        this.statut = StatutSinistre.DECLARE;
        this.historique.add(new HistoriqueStatut(this, null, StatutSinistre.DECLARE,
                contrat.getTitulaire(), "Déclaration du sinistre", declareLe));
    }

    /**
     * Change le statut et trace le changement dans l'historique.
     * Ne vérifie pas si la transition est autorisée : c'est le rôle du service, via SinistreWorkflow.
     */
    public void changerStatut(StatutSinistre nouveauStatut, String auteur, String commentaire, LocalDateTime date) {
        this.historique.add(new HistoriqueStatut(this, this.statut, nouveauStatut, auteur, commentaire, date));
        this.statut = nouveauStatut;
    }

    /**
     * Construit la référence à partir de l'identifiant généré par la base,
     * ce qui la rend unique sans compteur à gérer. À appeler après le premier enregistrement.
     */
    public void attribuerReference() {
        if (id == null) {
            throw new IllegalStateException("Le sinistre doit être enregistré avant de recevoir une référence");
        }
        this.reference = "SIN-%d-%06d".formatted(dateDeclaration.getYear(), id);
    }

    public void setMontantIndemnise(BigDecimal montantIndemnise) {
        this.montantIndemnise = montantIndemnise;
    }

    public Long getId() {
        return id;
    }

    public String getReference() {
        return reference;
    }

    public Contrat getContrat() {
        return contrat;
    }

    public TypeSinistre getType() {
        return type;
    }

    public LocalDate getDateSurvenance() {
        return dateSurvenance;
    }

    public LocalDate getDateDeclaration() {
        return dateDeclaration;
    }

    public String getLieu() {
        return lieu;
    }

    public String getDescription() {
        return description;
    }

    public BigDecimal getMontantEstime() {
        return montantEstime;
    }

    public BigDecimal getMontantIndemnise() {
        return montantIndemnise;
    }

    public StatutSinistre getStatut() {
        return statut;
    }

    public boolean isDeclarationTardive() {
        return declarationTardive;
    }

    public List<HistoriqueStatut> getHistorique() {
        return historique;
    }
}
