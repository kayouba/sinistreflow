package com.kayouba.sinistreflow.contrat;

import com.kayouba.sinistreflow.sinistre.TypeSinistre;
import jakarta.persistence.CollectionTable;
import jakarta.persistence.Column;
import jakarta.persistence.ElementCollection;
import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.FetchType;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.HashSet;
import java.util.Set;

/**
 * Contrat d'assurance d'un sociétaire, avec ses garanties, sa franchise et son plafond.
 */
@Entity
public class Contrat {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false, unique = true)
    private String numero;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private TypeContrat type;

    @Column(nullable = false)
    private String titulaire;

    @Column(nullable = false)
    private LocalDate dateDebut;

    @Column(nullable = false)
    private LocalDate dateFin;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private StatutContrat statut;

    /**
     * Types de sinistres couverts. Stockés dans une table à part (contrat_garantie),
     * chargés avec le contrat car on en a presque toujours besoin et la liste est courte.
     */
    @ElementCollection(fetch = FetchType.EAGER)
    @CollectionTable(name = "contrat_garantie", joinColumns = @JoinColumn(name = "contrat_id"))
    @Enumerated(EnumType.STRING)
    @Column(name = "type_sinistre", nullable = false)
    private Set<TypeSinistre> garanties = new HashSet<>();

    /** Part du dommage qui reste à la charge du sociétaire. */
    @Column(nullable = false, precision = 12, scale = 2)
    private BigDecimal franchise;

    /** Montant maximum indemnisé par sinistre. */
    @Column(nullable = false, precision = 12, scale = 2)
    private BigDecimal plafond;

    /** Constructeur sans argument exigé par JPA, inutilisable ailleurs. */
    protected Contrat() {
    }

    public Contrat(String numero, TypeContrat type, String titulaire,
                   LocalDate dateDebut, LocalDate dateFin, StatutContrat statut,
                   Set<TypeSinistre> garanties, BigDecimal franchise, BigDecimal plafond) {
        this.numero = numero;
        this.type = type;
        this.titulaire = titulaire;
        this.dateDebut = dateDebut;
        this.dateFin = dateFin;
        this.statut = statut;
        this.garanties = new HashSet<>(garanties);
        this.franchise = franchise;
        this.plafond = plafond;
    }

    public Long getId() {
        return id;
    }

    public String getNumero() {
        return numero;
    }

    public TypeContrat getType() {
        return type;
    }

    public String getTitulaire() {
        return titulaire;
    }

    public LocalDate getDateDebut() {
        return dateDebut;
    }

    public LocalDate getDateFin() {
        return dateFin;
    }

    public StatutContrat getStatut() {
        return statut;
    }

    public Set<TypeSinistre> getGaranties() {
        return garanties;
    }

    public BigDecimal getFranchise() {
        return franchise;
    }

    public BigDecimal getPlafond() {
        return plafond;
    }
}
