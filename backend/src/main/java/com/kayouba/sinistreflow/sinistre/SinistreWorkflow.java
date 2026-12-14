package com.kayouba.sinistreflow.sinistre;

import com.kayouba.sinistreflow.common.TransitionInterditeException;
import org.springframework.stereotype.Component;

import java.util.EnumSet;
import java.util.Map;
import java.util.Set;

import static com.kayouba.sinistreflow.sinistre.StatutSinistre.ACCEPTE;
import static com.kayouba.sinistreflow.sinistre.StatutSinistre.CLOS;
import static com.kayouba.sinistreflow.sinistre.StatutSinistre.DECLARE;
import static com.kayouba.sinistreflow.sinistre.StatutSinistre.EN_INSTRUCTION;
import static com.kayouba.sinistreflow.sinistre.StatutSinistre.EXPERTISE;
import static com.kayouba.sinistreflow.sinistre.StatutSinistre.INDEMNISE;
import static com.kayouba.sinistreflow.sinistre.StatutSinistre.REFUSE;

/**
 * Seul endroit qui définit le cycle de vie d'un dossier.
 *
 * <pre>
 * DECLARE -> EN_INSTRUCTION -> EXPERTISE -> ACCEPTE -> INDEMNISE -> CLOS
 *                           -> ACCEPTE
 *                           -> REFUSE -> CLOS
 *            EXPERTISE -> REFUSE
 * </pre>
 *
 * Ajouter un statut ou une transition se fait ici, et nulle part ailleurs.
 */
@Component
public class SinistreWorkflow {

    /** Pour chaque statut, les statuts accessibles. EnumSet garde l'ordre de déclaration de l'enum. */
    private static final Map<StatutSinistre, EnumSet<StatutSinistre>> TRANSITIONS = Map.of(
            DECLARE, EnumSet.of(EN_INSTRUCTION),
            EN_INSTRUCTION, EnumSet.of(EXPERTISE, ACCEPTE, REFUSE),
            EXPERTISE, EnumSet.of(ACCEPTE, REFUSE),
            ACCEPTE, EnumSet.of(INDEMNISE),
            REFUSE, EnumSet.of(CLOS),
            INDEMNISE, EnumSet.of(CLOS),
            CLOS, EnumSet.noneOf(StatutSinistre.class)
    );

    public Set<StatutSinistre> transitionsPossibles(StatutSinistre statutActuel) {
        // Copie : l'appelant ne peut pas modifier la table des transitions
        return EnumSet.copyOf(TRANSITIONS.get(statutActuel));
    }

    public void verifierTransition(StatutSinistre statutActuel, StatutSinistre nouveauStatut) {
        if (!TRANSITIONS.get(statutActuel).contains(nouveauStatut)) {
            throw new TransitionInterditeException("Transition interdite : un dossier au statut « "
                    + statutActuel.getLibelle() + " » ne peut pas passer au statut « "
                    + nouveauStatut.getLibelle() + " ».");
        }
    }
}
