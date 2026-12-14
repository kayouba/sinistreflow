package com.kayouba.sinistreflow.sinistre;

import com.kayouba.sinistreflow.common.TransitionInterditeException;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.params.ParameterizedTest;
import org.junit.jupiter.params.provider.CsvSource;

import java.util.Set;

import static com.kayouba.sinistreflow.sinistre.StatutSinistre.ACCEPTE;
import static com.kayouba.sinistreflow.sinistre.StatutSinistre.CLOS;
import static com.kayouba.sinistreflow.sinistre.StatutSinistre.DECLARE;
import static com.kayouba.sinistreflow.sinistre.StatutSinistre.EN_INSTRUCTION;
import static com.kayouba.sinistreflow.sinistre.StatutSinistre.EXPERTISE;
import static com.kayouba.sinistreflow.sinistre.StatutSinistre.REFUSE;
import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatCode;
import static org.assertj.core.api.Assertions.assertThatThrownBy;

class SinistreWorkflowTest {

    private final SinistreWorkflow workflow = new SinistreWorkflow();

    /** Les 9 transitions du schéma de la spécification. */
    @ParameterizedTest(name = "{0} -> {1} est autorisée")
    @CsvSource({
            "DECLARE, EN_INSTRUCTION",
            "EN_INSTRUCTION, EXPERTISE",
            "EN_INSTRUCTION, ACCEPTE",
            "EN_INSTRUCTION, REFUSE",
            "EXPERTISE, ACCEPTE",
            "EXPERTISE, REFUSE",
            "ACCEPTE, INDEMNISE",
            "INDEMNISE, CLOS",
            "REFUSE, CLOS"
    })
    void transitions_autorisees(StatutSinistre actuel, StatutSinistre nouveau) {
        assertThatCode(() -> workflow.verifierTransition(actuel, nouveau)).doesNotThrowAnyException();
    }

    @ParameterizedTest(name = "{0} -> {1} est interdite")
    @CsvSource({
            "DECLARE, ACCEPTE",
            "DECLARE, INDEMNISE",
            "EN_INSTRUCTION, INDEMNISE",
            "ACCEPTE, REFUSE",
            "REFUSE, ACCEPTE",
            "INDEMNISE, ACCEPTE",
            "CLOS, EN_INSTRUCTION",
            "EXPERTISE, EXPERTISE"
    })
    void transitions_interdites(StatutSinistre actuel, StatutSinistre nouveau) {
        assertThatThrownBy(() -> workflow.verifierTransition(actuel, nouveau))
                .isInstanceOf(TransitionInterditeException.class);
    }

    @Test
    void le_message_d_erreur_utilise_les_libelles() {
        assertThatThrownBy(() -> workflow.verifierTransition(DECLARE, ACCEPTE))
                .hasMessage("Transition interdite : un dossier au statut « Déclaré » ne peut pas passer au statut « Accepté ».");
    }

    @Test
    void liste_les_transitions_possibles_dans_l_ordre_du_cycle_de_vie() {
        assertThat(workflow.transitionsPossibles(EN_INSTRUCTION)).containsExactly(EXPERTISE, ACCEPTE, REFUSE);
        assertThat(workflow.transitionsPossibles(EXPERTISE)).containsExactly(ACCEPTE, REFUSE);
    }

    @Test
    void un_dossier_clos_n_a_plus_aucune_transition() {
        assertThat(workflow.transitionsPossibles(CLOS)).isEmpty();
    }

    /** Garde-fou : chaque paire (actuel, nouveau) est cohérente entre les deux méthodes publiques. */
    @Test
    void verifier_et_lister_sont_coherents_pour_toutes_les_paires() {
        int autorisees = 0;
        for (StatutSinistre actuel : StatutSinistre.values()) {
            Set<StatutSinistre> possibles = workflow.transitionsPossibles(actuel);
            for (StatutSinistre nouveau : StatutSinistre.values()) {
                if (possibles.contains(nouveau)) {
                    autorisees++;
                    assertThatCode(() -> workflow.verifierTransition(actuel, nouveau)).doesNotThrowAnyException();
                } else {
                    assertThatThrownBy(() -> workflow.verifierTransition(actuel, nouveau))
                            .isInstanceOf(TransitionInterditeException.class);
                }
            }
        }
        assertThat(autorisees).isEqualTo(9);
    }
}
