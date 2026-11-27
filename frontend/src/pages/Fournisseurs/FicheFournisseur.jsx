
import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import FormulaireFournisseur from "./FormulaireFournisseur";

const API = "http://localhost:5000";

const fournisseurVide = {
  type: "entreprise",
  nom: "",
  raison_sociale: "",
  nom_commercial: "",
  forme_juridique: "",
  rc: "",
  nif: "",
  nis: "",
  article_fiscal: "",
  telephone: "",
  telephone_secondaire: "",
  email: "",
  site_web: "",
  adresse: "",
  ville: "",
  wilaya: "",
  code_postal: "",
  pays: "Algérie",
  contact_nom: "",
  contact_fonction: "",
  contact_telephone: "",
  contact_email: "",
  mode_paiement: "",
  delai_paiement: "",
  banque: "",
  rib: "",
  notes: "",
};

function FicheFournisseur() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [fournisseur, setFournisseur] = useState(null);
  const [chargement, setChargement] = useState(true);
  const [erreur, setErreur] = useState("");
  const [modeModification, setModeModification] = useState(false);
  const [enregistrement, setEnregistrement] = useState(false);

  // Récupérer le fournisseur depuis le backend
  useEffect(() => {
    async function chargerFournisseur() {
      try {
        setChargement(true);
        setErreur("");

        const response = await fetch(`${API}/fournisseurs/${id}`);

        const resultat = await response.json();

        if (!response.ok) {
          throw new Error(
            resultat.message || "Fournisseur introuvable."
          );
        }

        setFournisseur(resultat);
      } catch (erreur) {
        console.error("Erreur de chargement :", erreur);
        setErreur(erreur.message);
      } finally {
        setChargement(false);
      }
    }

    chargerFournisseur();
  }, [id]);

  // Modifier le fournisseur
  async function enregistrerModification(donnees) {
    try {
      setEnregistrement(true);

      const fournisseurModifie = {
        ...fournisseur,
        ...donnees,
      };

      const response = await fetch(`${API}/fournisseurs/${id}`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(fournisseurModifie),
      });

      const resultat = await response.json();

      if (!response.ok) {
        throw new Error(
          resultat.message || "Impossible de modifier le fournisseur."
        );
      }

      setFournisseur(fournisseurModifie);
      setModeModification(false);

      alert("Fournisseur modifié avec succès.");
    } catch (erreur) {
      console.error("Erreur de modification :", erreur);
      alert(erreur.message);
    } finally {
      setEnregistrement(false);
    }
  }

  // Activer ou désactiver le fournisseur
  async function changerStatut() {
    const actif = Number(fournisseur.actif) === 1;
    const nouveauStatut = !actif;

    // Demander confirmation uniquement avant la désactivation
    if (actif) {
      const confirmation = window.confirm(
        "Voulez-vous vraiment désactiver ce fournisseur ?"
      );

      if (!confirmation) {
        return;
      }
    }

    try {
      const response = await fetch(
        `${API}/fournisseurs/${id}/statut`,
        {
          method: "PATCH",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            actif: nouveauStatut,
          }),
        }
      );

      const resultat = await response.json();

      if (!response.ok) {
        throw new Error(
          resultat.message || "Impossible de modifier le statut."
        );
      }

      setFournisseur((ancienFournisseur) => ({
        ...ancienFournisseur,
        actif: nouveauStatut ? 1 : 0,
      }));
    } catch (erreur) {
      console.error("Erreur de changement de statut :", erreur);
      alert(erreur.message);
    }
  }

  function afficherValeur(valeur) {
    if (valeur === null || valeur === undefined || valeur === "") {
      return "Non renseigné";
    }

    return valeur;
  }

  function ligne(label, valeur) {
    return (
      <div
        key={label}
        style={{
          padding: "12px 0",
          borderBottom: "1px solid #eee",
        }}
      >
        <div style={{ color: "#777", fontSize: "13px" }}>
          {label}
        </div>

        <div style={{ marginTop: "5px", fontWeight: "500" }}>
          {afficherValeur(valeur)}
        </div>
      </div>
    );
  }

  function section(titre, contenu) {
    return (
      <section
        style={{
          border: "1px solid #ddd",
          borderRadius: "8px",
          padding: "20px",
          marginBottom: "20px",
        }}
      >
        <h3 style={{ marginTop: 0 }}>{titre}</h3>

        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))",
            columnGap: "25px",
          }}
        >
          {contenu}
        </div>
      </section>
    );
  }

  // Pendant le chargement
  if (chargement) {
    return (
      <div className="page">
        <p>Chargement du fournisseur...</p>
      </div>
    );
  }

  // En cas d'erreur ou de fournisseur introuvable
  if (erreur || !fournisseur) {
    return (
      <div className="page">
        <h1>Fournisseur introuvable</h1>

        <p>
          {erreur || "Ce fournisseur n'existe pas."}
        </p>

        <button onClick={() => navigate("/fournisseurs")}>
          Retour à la liste
        </button>
      </div>
    );
  }

  const fournisseurComplet = {
    ...fournisseurVide,
    ...fournisseur,
  };

  const estActif = Number(fournisseur.actif) === 1;

  return (
    <div className="page">
      {modeModification ? (
        <>
          <h1>Modifier le fournisseur</h1>

          <FormulaireFournisseur
            fournisseurInitial={fournisseurComplet}
            onEnregistrer={enregistrerModification}
            onAnnuler={() => setModeModification(false)}
            titre="Modifier les informations"
            texteBouton={
              enregistrement
                ? "Enregistrement..."
                : "Enregistrer les modifications"
            }
          />
        </>
      ) : (
        <>
          {/* EN-TÊTE */}
          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              flexWrap: "wrap",
              gap: "15px",
              marginBottom: "25px",
            }}
          >
            <div>
              <h1>{fournisseurComplet.nom}</h1>

              <span
                style={{
                  display: "inline-block",
                  padding: "5px 12px",
                  borderRadius: "20px",
                  background: estActif ? "#d9f5e2" : "#eee",
                  color: estActif ? "#16743a" : "#666",
                  fontSize: "13px",
                }}
              >
                {estActif ? "Fournisseur actif" : "Fournisseur inactif"}
              </span>
            </div>

            <div
              style={{
                display: "flex",
                gap: "10px",
                flexWrap: "wrap",
              }}
            >
              <button onClick={() => navigate("/fournisseurs")}>
                Retour
              </button>

              <button onClick={() => setModeModification(true)}>
                Modifier
              </button>

              <button
                onClick={changerStatut}
                style={{
                  background: estActif ? "#b83232" : "#21834a",
                  color: "white",
                }}
              >
                {estActif ? "Désactiver" : "Réactiver"}
              </button>
            </div>
          </div>

          {/* IDENTITÉ */}
          {section("1. Identité du fournisseur", [
            ligne("Type", fournisseurComplet.type),
            ligne("Nom", fournisseurComplet.nom),
            ligne("Raison sociale", fournisseurComplet.raison_sociale),
            ligne("Nom commercial", fournisseurComplet.nom_commercial),
            ligne("Forme juridique", fournisseurComplet.forme_juridique),
          ])}

          {/* ADMINISTRATIF */}
          {section("2. Informations administratives", [
            ligne("Registre de commerce (RC)", fournisseurComplet.rc),
            ligne("NIF", fournisseurComplet.nif),
            ligne("NIS", fournisseurComplet.nis),
            ligne("Article fiscal", fournisseurComplet.article_fiscal),
          ])}

          {/* COORDONNÉES */}
          {section("3. Coordonnées", [
            ligne("Téléphone principal", fournisseurComplet.telephone),
            ligne("Téléphone secondaire", fournisseurComplet.telephone_secondaire),
            ligne("E-mail", fournisseurComplet.email),
            ligne("Site web", fournisseurComplet.site_web),
            ligne("Adresse", fournisseurComplet.adresse),
            ligne("Ville", fournisseurComplet.ville),
            ligne("Wilaya", fournisseurComplet.wilaya),
            ligne("Code postal", fournisseurComplet.code_postal),
            ligne("Pays", fournisseurComplet.pays),
          ])}

          {/* CONTACT */}
          {section("4. Personne à contacter", [
            ligne("Nom du contact", fournisseurComplet.contact_nom),
            ligne("Fonction", fournisseurComplet.contact_fonction),
            ligne("Téléphone", fournisseurComplet.contact_telephone),
            ligne("E-mail", fournisseurComplet.contact_email),
          ])}

          {/* PAIEMENT */}
          {section("5. Conditions de paiement", [
            ligne("Mode de paiement préféré", fournisseurComplet.mode_paiement),
            ligne("Délai habituel", fournisseurComplet.delai_paiement),
            ligne("Banque", fournisseurComplet.banque),
            ligne("RIB", fournisseurComplet.rib),
          ])}

          {/* NOTES */}
          {section("6. Notes complémentaires", [
            ligne("Observations", fournisseurComplet.notes),
            ligne(
              "Date de création",
              fournisseurComplet.date_creation
                ? new Date(fournisseurComplet.date_creation).toLocaleDateString("fr-FR")
                : "Non renseignée"
            ),
          ])}

          {/* HISTORIQUE DES ACHATS */}
          <section
            style={{
              border: "1px solid #ddd",
              borderRadius: "8px",
              padding: "20px",
              marginBottom: "20px",
            }}
          >
            <h3>7. Historique des achats</h3>

            <p>
              L'historique des achats sera connecté au module Achats
              lorsque nous développerons cette fonctionnalité.
            </p>

            <p style={{ color: "#777" }}>
              Aucun historique disponible pour le moment.
            </p>
          </section>
        </>
      )}
    </div>
  );
}

export default FicheFournisseur;
