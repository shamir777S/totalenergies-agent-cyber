"""Cockpit local. Le service Node possède le JSON et les écritures Notion."""
from datetime import date
import json
import os
from pathlib import Path
import uuid

from dotenv import load_dotenv
import pandas as pd
import requests
import streamlit as st

ROOT = Path(__file__).resolve().parent
load_dotenv(ROOT / '.env')
BASE_URL = f"http://127.0.0.1:{os.getenv('AGENT_PORT', '8787')}"

st.set_page_config(page_title='Veille Data Security', page_icon='🛡️', layout='wide')


def api(path, method='GET', payload=None):
    response = requests.request(
        method, BASE_URL + path, json=payload,
        headers={'Authorization': f"Bearer {os.getenv('SERVICE_TOKEN', '')}"},
        timeout=780,
    )
    result = response.json()
    if not response.ok:
        raise ValueError(result.get('error', 'Le service a refusé la demande.'))
    return result


def refresh():
    st.rerun()


def show_table(rows, fields=None):
    if not rows:
        st.info('Aucune entrée pour cette sélection.')
        return
    frame = pd.DataFrame(rows)
    if fields:
        frame = frame[[field for field in fields if field in frame.columns]]
    for column in frame.columns:
        frame[column] = frame[column].map(lambda value: ', '.join(map(str, value)) if isinstance(value, list) else value)
    st.dataframe(frame, hide_index=True, width='stretch')


try:
    state = api('/api/data')
except (requests.RequestException, ValueError) as error:
    st.title('Veille Data Security')
    st.error(f'Service indisponible. {error}')
    st.write('Démarrer le service avec `npm start` puis relancer cette page.')
    st.stop()

data = state['data']
requirements = data['exigences']
labels = {row['id']: row['libelle'] for key in ['textes', 'exigences', 'controles', 'risques', 'jurisprudence', 'lots_action'] for row in data[key]}

with st.sidebar:
    st.title('Data Security')
    st.caption('M2 Gouvernance cyber · EPITA')
    st.write('**Cas TotalEnergies**')
    view = st.radio('Navigation', ['Fil de veille', 'Textes et matrices', 'Validation humaine', 'Pilotage et échéances'])
    st.divider()
    st.caption('Données et actifs de démonstration')
    st.write('Modèle simulé' if state['mode'] == 'demo' else 'Modèle réel configuré')
    st.write('Notion configuré' if state['notion'] else 'Synchronisation Notion à configurer')
    if st.button('Actualiser'):
        refresh()

st.title(view)
st.caption('Protéger les données stratégiques · Maintenir la continuité · Encadrer les usages IA')
if state['mode'] == 'demo':
    st.info('Mode démonstration. Le SDK Vercel exécute un modèle simulé déterministe. Aucun appel à un LLM réel.')
if 'notice' in st.session_state:
    st.success(st.session_state.pop('notice'))

if view == 'Fil de veille':
    critical = sum(row['gravite'] == 'Critique' for row in data['textes'])
    a, b, c = st.columns(3)
    a.metric('Sources disponibles', len(data['textes']))
    b.metric('Priorité critique', critical)
    c.metric('Exigences à revoir', sum(row['statut'] == 'À valider' for row in requirements))
    selected = st.multiselect('Gravité', ['Critique', 'Haute', 'Moyenne'], default=['Critique', 'Haute', 'Moyenne'])
    show_table([row for row in data['textes'] if row['gravite'] in selected], ['id', 'libelle', 'nature', 'gravite', 'date'])
    source_id = st.selectbox('Texte à analyser', [row['id'] for row in data['textes']], format_func=lambda key: f'{key} — {labels[key]}')
    source = next(row for row in data['textes'] if row['id'] == source_id)
    st.write(source['contenu'])
    st.link_button('Ouvrir la source publique', source['url'])
    st.session_state.setdefault('generation_key', str(uuid.uuid4()))
    if st.button('Générer une exigence', type='primary'):
        try:
            with st.spinner('Analyse selon le skill et publication de la proposition…'):
                result = api('/api/analyse', 'POST', {'texte_id': source_id, 'generation_key': st.session_state['generation_key']})
            st.session_state['selected_requirement'] = result['exigence']['id']
            st.session_state['generation_key'] = str(uuid.uuid4())
            st.session_state['notice'] = f"Exigence {result['exigence']['id']} créée au statut À valider."
            if result['tool_error']:
                st.warning(result['tool_error'])
            refresh()
        except (requests.RequestException, ValueError) as error:
            st.error(str(error))

elif view == 'Textes et matrices':
    st.write('Chaque ligne relie la source, la mesure proposée, les contrôles et les conséquences métier.')
    matrix = []
    for risk in data['risques']:
        controls = [row for row in data['controles'] if row['id'] in risk['controles']]
        requirement_ids = {key for row in controls for key in row['exigences']}
        linked_requirements = [row for row in requirements if row['id'] in requirement_ids]
        matrix.append({
            'Textes': ', '.join(risk['textes']),
            'Exigences': ', '.join(row['id'] for row in linked_requirements),
            'Contrôles': ', '.join(row['id'] for row in controls),
            'Risque': f"{risk['id']} — {risk['libelle']}",
            'Score V × I': risk['vraisemblance'] * risk['impact'],
            'Jurisprudence': ', '.join(row['id'] for row in data['jurisprudence'] if risk['id'] in row['risques']) or 'Aucun précédent associé',
            'Lots': ', '.join(row['id'] for row in data['lots_action'] if risk['id'] in row['risques']),
        })
    st.dataframe(pd.DataFrame(matrix), hide_index=True, width='stretch')
    st.caption('Le score de risque est indicatif. Une exigence générée reste liée à sa source et attend la revue avant son rattachement à des contrôles.')
    tabs = st.tabs(['Textes', 'Exigences', 'Contrôles', 'Risques', 'Jurisprudence', 'Lots d’action'])
    for tab, key in zip(tabs, ['textes', 'exigences', 'controles', 'risques', 'jurisprudence', 'lots_action']):
        with tab:
            if key == 'exigences':
                show_table(data[key], ['id', 'libelle', 'statut', 'relecteur', 'commentaire_relecteur', 'revision', 'textes', 'objectif_metier'])
            else:
                show_table(data[key])
            if key in state['notion_bases']:
                st.link_button('Ouvrir cette base dans Notion', state['notion_bases'][key]['url'])
    st.write('**Contexte métier**')
    st.write(data['contexte'])

elif view == 'Validation humaine':
    st.write('La décision revient au relecteur. Aucun changement technique n’est déclenché par cette revue.')
    pending = [row for row in requirements if row['statut'] == 'À valider']
    a, b, c = st.columns(3)
    a.metric('À valider', len(pending))
    b.metric('Corrigées', sum(row['statut'] == 'Corrigée' for row in requirements))
    c.metric('Rejetées', sum(row['statut'] == 'Rejetée' for row in requirements))
    ids = [row['id'] for row in requirements]
    wanted = st.session_state.get('selected_requirement', ids[0])
    current_id = st.selectbox('Exigence à examiner', ids, index=ids.index(wanted) if wanted in ids else 0,
                              format_func=lambda key: f'{key} — {labels[key][:85]}')
    row = next(item for item in requirements if item['id'] == current_id)
    st.write(f"**Statut** {row['statut']} · **Révision** {row['revision']} · **Synchronisation** {row.get('sync_statut', 'Local')}")
    st.caption(f"Origine — {row.get('origine', 'Exemple pédagogique')}")
    for source in data['textes']:
        if source['id'] in row['textes']:
            st.write(f"Source {source['id']} — {source['libelle']}")
            st.link_button('Consulter la référence', source['url'], key=f"source-{source['id']}")
    st.write('**Objectif métier**', row.get('objectif_metier', ''))
    with st.expander('Analyse Data Security et limites'):
        for axis, analysis in row.get('axes', {}).items():
            st.write(f"**{axis} — {analysis['conclusion']}**")
            st.write(analysis['justification'])
            st.write(analysis['mesure'])
        st.write(row.get('applicabilite', ''))
        for limitation in row.get('limites', []):
            st.write('• ' + limitation)
    reviewed = row['statut'] != 'À valider'
    version = f"{current_id}-{row['revision']}"
    if row['statut'] == 'Corrigée':
        st.caption("Le libellé corrigé fait foi. Les suggestions de l’agent restent dans la trace initiale.")
        with st.expander('Proposition initiale de l’agent'):
            st.write(row.get('libelle_initial', ''))
            st.write({k: row[k] for k in ('responsable', 'delai_jours', 'preuve_attendue') if k in row})
    relecteur = st.text_input('Nom du relecteur', value=row.get('relecteur', ''), disabled=reviewed, key=f'reviewer-{version}')
    libelle = st.text_area('Libellé proposé ou corrigé', value=row['libelle'], height=110, disabled=reviewed, key=f'label-{version}')
    comment = st.text_area('Commentaire de revue — obligatoire pour un rejet', value=row.get('commentaire_relecteur', ''), disabled=reviewed, key=f'comment-{version}')
    columns = st.columns(3)
    decisions = [('Valider', 'Validée'), ('Corriger', 'Corrigée'), ('Rejeter', 'Rejetée')]
    for column, (button, decision) in zip(columns, decisions):
        with column:
            if st.button(button, disabled=row['statut'] != 'À valider', width='stretch'):
                try:
                    updated = api(f'/api/exigences/{current_id}/decision', 'POST', {
                        'revision': row['revision'], 'decision': decision, 'libelle': libelle,
                        'commentaire': comment, 'relecteur': relecteur,
                    })
                    st.session_state['selected_requirement'] = current_id
                    st.session_state['notice'] = f"Décision enregistrée — {updated['statut']}. Synchronisation — {updated['sync_statut']}."
                    refresh()
                except (requests.RequestException, ValueError) as error:
                    st.error(str(error))
    if row.get('sync_erreur'):
        st.warning(row['sync_erreur'])
    if row.get('sync_statut') == 'À synchroniser' and st.button('Réessayer la synchronisation'):
        try:
            api(f'/api/exigences/{current_id}/sync', 'POST', {})
            refresh()
        except (requests.RequestException, ValueError) as error:
            st.error(str(error))
    if row.get('echanges_agents'):
        st.write('**Échanges entre les trois agents**')
        st.caption(f"Exécution {row['execution_id']} · Modèle {row.get('modele', '')}")
        for message in row['echanges_agents']:
            with st.expander(f"{message['emetteur']} → {message['destinataire']} · {message['role']} · {message['duree_ms'] / 1000:.1f} s"):
                st.write('Entrée reçue')
                st.json(message['entree'])
                st.write('Réponse transmise')
                st.json(message['sortie'])
                st.caption(f"{message['debut']} → {message['fin']}")
        st.write('**Avis de l’agent de contrôle**')
        st.json(row.get('controle_agent', {}))
        st.download_button('Télécharger les échanges des agents', json.dumps(row['echanges_agents'], ensure_ascii=False, indent=2), file_name=f"echanges-{row['id']}.json", mime='application/json')
    st.write('**Entrée locale dans veille_ds.json**')
    st.json({key: row.get(key) for key in ['id', 'libelle', 'statut', 'commentaire_relecteur', 'relecteur', 'revision', 'sync_statut', 'skill_sha256']})
    if row.get('notion_url'):
        st.link_button('Ouvrir l’exigence dans Notion', row['notion_url'])
    if st.button('Vérifier la concordance avec Notion', disabled=not state['notion']):
        try:
            proof = api(f'/api/exigences/{current_id}/proof')
            left, right = st.columns(2)
            with left:
                st.write('**Fichier JSON local**')
                st.json({key: proof['local'].get(key) for key in ['id', 'libelle', 'statut', 'commentaire_relecteur', 'revision']})
            with right:
                st.write('**Réponse relue depuis l’API Notion**')
                st.json({key: proof['notion'][key] for key in ['libelle', 'statut', 'commentaire', 'revision']})
            if proof['concordance']:
                st.success('Concordance confirmée par une nouvelle lecture de Notion.')
            else:
                st.error('Écart détecté. Vérifier les modifications et reprendre la synchronisation.')
        except (requests.RequestException, ValueError) as error:
            st.error(str(error))

else:
    today = date.today()
    lots = data['lots_action']
    overdue = [row for row in lots if date.fromisoformat(row['echeance']) < today and row['avancement'] < 100]
    a, b, c, d = st.columns(4)
    a.metric('Lots ouverts', sum(row['avancement'] < 100 for row in lots))
    b.metric('Lots en retard', len(overdue))
    c.metric('Budget pédagogique', f"{sum(row['budget_eur'] for row in lots):,} €".replace(',', ' '))
    d.metric('À synchroniser', sum(row.get('sync_statut') == 'À synchroniser' for row in requirements))
    st.caption('Les budgets et échéances sont des hypothèses de travail. La validation d’une exigence ne lance pas un lot automatiquement.')
    show_table(lots, ['id', 'libelle', 'responsable', 'echeance', 'avancement', 'budget_eur', 'controles', 'risques'])
    for row in lots:
        st.write(f"**{row['id']} — {row['libelle']}** · {row['responsable']} · {row['echeance']}")
        st.progress(row['avancement'] / 100, text=f"{row['avancement']} %")
    st.write('**Décisions de revue**')
    counts = pd.DataFrame([{'Statut': status, 'Nombre': sum(row['statut'] == status for row in requirements)}
                           for status in ['À valider', 'Validée', 'Corrigée', 'Rejetée']])
    st.dataframe(counts, hide_index=True)
    with st.expander('Journal des générations et décisions'):
        st.json(data['historique'])
    st.download_button('Télécharger veille_ds.json', json.dumps(data, ensure_ascii=False, indent=2), file_name='veille_ds.json', mime='application/json')
