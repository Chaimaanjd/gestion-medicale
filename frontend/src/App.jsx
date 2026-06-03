import React, { useEffect, useMemo, useState } from 'react';
import { createRoot } from 'react-dom/client';
import {
    Activity,
    ArrowUpIcon,
    CalendarDays,
    ClipboardList,
    HeartPulse,
    LogOut,
    Plus,
    Search,
    Settings,
    Stethoscope,
    Trash2,
    UserRoundPlus,
    Users,
} from 'lucide-react';
import { Alert as UiAlert, AlertDescription } from '@/components/ui/alert';
import { Badge as UiBadge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardAction, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Table as UiTable, TableBody, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Textarea } from '@/components/ui/textarea';
import './app.css';

const API_URL = import.meta.env.VITE_API_URL ?? 'http://127.0.0.1:8000/api';

const vuesParRole = {
    administrateur: [
        ['tableau', 'Tableau de bord', Activity],
        ['profil', 'Modifier profil', Users],
        ['rendezVous', 'Rendez-vous', CalendarDays],
        ['medecins', 'Médecins', Stethoscope],
        ['patients', 'Patients', Users],
        ['dossiers', 'Dossiers médicaux', ClipboardList],
        ['consultations', 'Consultations', Activity],
        ['ordonnances', 'Ordonnances', ClipboardList],
        ['parametres', 'Paramètres', Settings],
    ],
    medecin: [
        ['tableau', 'Mon tableau de bord', Activity],
        ['profil', 'Modifier profil', Users],
        ['rendezVous', 'Mes rendez-vous', CalendarDays],
        ['patients', 'Mes patients', Users],
        ['dossiers', 'Dossiers médicaux', ClipboardList],
        ['consultations', 'Consultations', Activity],
        ['ordonnances', 'Ordonnances', ClipboardList],
        ['parametres', 'Disponibilités', Settings],
    ],
    patient: [
        ['tableau', 'Mon espace', Activity],
        ['profil', 'Modifier profil', Users],
        ['rendezVous', 'Mes rendez-vous', CalendarDays],
        ['medecins', 'Trouver un médecin', Stethoscope],
        ['dossiers', 'Mon dossier médical', ClipboardList],
        ['consultations', 'Mes consultations', Activity],
    ],
};

const statuts = { en_attente: 'En attente', confirme: 'Confirmé', annule: 'Annulé', termine: 'Terminé' };
const jours = { 1: 'Lundi', 2: 'Mardi', 3: 'Mercredi', 4: 'Jeudi', 5: 'Vendredi', 6: 'Samedi', 7: 'Dimanche' };

function App() {
    const [token, setToken] = useState(localStorage.getItem('jeton_medical') || '');
    const [utilisateur, setUtilisateur] = useState(null);
    const [etat, setEtat] = useState(null);
    const [pagePublique, setPagePublique] = useState('accueil');
    const [vue, setVue] = useState('tableau');
    const [chargement, setChargement] = useState(Boolean(token));
    const [message, setMessage] = useState('');
    const [erreur, setErreur] = useState('');
    const [recherche, setRecherche] = useState('');

    useEffect(() => {
        if (!token) {
            setChargement(false);
            return;
        }

        api('/api/moi', 'GET', null, token)
            .then((payload) => {
                setUtilisateur(payload.utilisateur);
                return chargerDonnees(token, payload.utilisateur);
            })
            .then(setEtat)
            .catch(() => deconnecter(false))
            .finally(() => setChargement(false));
    }, []);

    const connecter = async (identifiants) => {
        setErreur('');
        const payload = await api('/api/connexion', 'POST', identifiants);
        localStorage.setItem('jeton_medical', payload.token);
        setToken(payload.token);
        setUtilisateur(payload.utilisateur);
        setEtat(await chargerDonnees(payload.token, payload.utilisateur));
        setVue('tableau');
        setMessage('Connexion réussie.');
    };

    const inscrire = async (donnees) => {
        setErreur('');
        const payload = await api('/api/inscription', 'POST', donnees);
        localStorage.setItem('jeton_medical', payload.token);
        setToken(payload.token);
        setUtilisateur(payload.utilisateur);
        setEtat(await chargerDonnees(payload.token, payload.utilisateur));
        setVue('tableau');
        setMessage('Votre compte patient a été créé avec succès.');
    };

    const deconnecter = async (appelApi = true) => {
        if (appelApi && token) {
            await api('/api/deconnexion', 'POST', null, token).catch(() => null);
        }
        localStorage.removeItem('jeton_medical');
        setToken('');
        setUtilisateur(null);
        setEtat(null);
        setVue('tableau');
        setMessage('');
        setErreur('');
    };

    const recharger = async () => {
        setEtat(await chargerDonnees(token, utilisateur));
    };

    const action = async (promesse, succes) => {
        setMessage('');
        setErreur('');
        try {
            await promesse;
            await recharger();
            setMessage(succes);
        } catch (exception) {
            setErreur(exception.message);
        }
    };

    if (!token || !utilisateur) {
        return (
            <PortailPublic
                page={pagePublique}
                setPage={setPagePublique}
                connecter={connecter}
                inscrire={inscrire}
                erreur={erreur}
                setErreur={setErreur}
            />
        );
    }

    if (chargement || !etat) {
        return <div className="chargement">Chargement de votre espace...</div>;
    }

    const vues = vuesParRole[utilisateur.role];

    return (
        <main className="application">
            <aside className="barre-laterale">
                <div className="marque">
                    <span className="logo"><HeartPulse size={24} /></span>
                    <div>
                        <strong>MediGestion</strong>
                        <small>{libelleRole(utilisateur.role)}</small>
                    </div>
                </div>
                <nav>
                    {vues.map(([id, label, Icone]) => (
                        <Button variant="ghost" className={vue === id ? 'actif' : ''} key={id} onClick={() => setVue(id)}>
                            <Icone size={18} /> {label}
                        </Button>
                    ))}
                    <Button variant="ghost" onClick={() => deconnecter(true)}><LogOut size={18} /> Déconnexion</Button>
                </nav>
            </aside>

            <section className="contenu">
                <Entete vue={vue} utilisateur={utilisateur} />
                {message && <UiAlert className="alerte succes"><AlertDescription>{message}</AlertDescription></UiAlert>}
                {erreur && <UiAlert variant="destructive" className="alerte erreur"><AlertDescription>{erreur}</AlertDescription></UiAlert>}
                {vue === 'tableau' && <TableauDeBord etat={etat} utilisateur={utilisateur} />}
                {vue === 'profil' && <Profil utilisateur={utilisateur} token={token} action={action} setUtilisateur={setUtilisateur} />}
                {vue === 'rendezVous' && <RendezVous etat={etat} utilisateur={utilisateur} token={token} action={action} />}
                {vue === 'medecins' && <Medecins etat={etat} utilisateur={utilisateur} token={token} action={action} recherche={recherche} setRecherche={setRecherche} />}
                {vue === 'patients' && <Patients etat={etat} utilisateur={utilisateur} token={token} action={action} recherche={recherche} setRecherche={setRecherche} />}
                {vue === 'dossiers' && <Dossiers etat={etat} utilisateur={utilisateur} token={token} action={action} />}
                {vue === 'consultations' && <Consultations etat={etat} utilisateur={utilisateur} token={token} action={action} />}
                {vue === 'ordonnances' && <Ordonnances etat={etat} utilisateur={utilisateur} token={token} action={action} />}
                {vue === 'parametres' && <Parametres etat={etat} utilisateur={utilisateur} token={token} action={action} />}
            </section>
        </main>
    );
}

function PortailPublic({ page, setPage, connecter, inscrire, erreur, setErreur }) {
    return (
        <main className="site-public">
            <header className="navigation-publique">
                <div className="marque">
                    <span className="logo"><HeartPulse size={24} /></span>
                    <div>
                        <strong>MediGestion</strong>
                        <small>Plateforme médicale sécurisée</small>
                    </div>
                </div>
                <nav className="nav-publique">
                    <Button variant="outline" className={page === 'accueil' ? 'actif' : ''} onClick={() => setPage('accueil')}>Accueil</Button>
                    <Button variant="outline" className={page === 'connexion' ? 'actif' : ''} onClick={() => setPage('connexion')}>Connexion</Button>
                    <Button variant="outline" className={page === 'inscription' ? 'actif' : ''} onClick={() => setPage('inscription')}>Créer un compte</Button>
                </nav>
            </header>

            {page === 'accueil' && <AccueilPublic setPage={setPage} />}
            {page === 'connexion' && <Connexion onSubmit={connecter} erreur={erreur} setErreur={setErreur} setPage={setPage} />}
            {page === 'inscription' && <Inscription onSubmit={inscrire} erreur={erreur} setErreur={setErreur} setPage={setPage} />}
        </main>
    );
}

function AccueilPublic({ setPage }) {
    const espaces = [
        [Stethoscope, 'Espace médecin', 'Rendez-vous, dossiers, diagnostics, ordonnances et disponibilités.'],
        [Users, 'Espace patient', 'Création de compte, réservation, dossier médical et ordonnances PDF.'],
        [Settings, 'Espace administrateur', 'Gestion des comptes, spécialités, statistiques et paramètres médicaux.'],
    ];

    return (
        <>
            <section className="hero-public">
                <div className="hero-contenu">
                    <UiBadge className="badge-hero">Plateforme médicale sécurisée</UiBadge>
                    <p className="surtitre">Santé, rendez-vous et suivi médical</p>
                    <h1>Gérez toute votre clinique depuis une interface claire et moderne.</h1>
                    <p>
                        MediGestion centralise la prise de rendez-vous, les disponibilités, les dossiers médicaux,
                        les consultations et les ordonnances PDF dans des espaces séparés et sécurisés.
                    </p>
                    <div className="actions-hero">
                        <Button size="lg" onClick={() => setPage('inscription')}>Créer un compte patient</Button>
                        <Button variant="outline" size="lg" onClick={() => setPage('connexion')}>Se connecter</Button>
                        <Button variant="outline" size="icon" aria-label="Accéder à la connexion" onClick={() => setPage('connexion')}>
                            <ArrowUpIcon />
                        </Button>
                    </div>
                    <div className="indicateurs-hero">
                        <span><strong>3</strong> espaces sécurisés</span>
                        <span><strong>PDF</strong> dossiers et ordonnances</span>
                        <span><strong>24h</strong> suivi médical</span>
                    </div>
                </div>
                <Card className="apercu-public">
                    <div className="halo-carte"></div>
                    <div className="barre-apercu">
                        <span></span><span></span><span></span>
                    </div>
                    <CardHeader className="carte-apercu principale">
                        <CardTitle>Rendez-vous confirmé</CardTitle>
                        <CardDescription>Dr. Nadia El Amrani - Cardiologie</CardDescription>
                        <CardAction>
                            <Button variant="outline" size="icon" aria-label="Voir le rendez-vous">
                                <CalendarDays />
                            </Button>
                        </CardAction>
                    </CardHeader>
                    <CardContent className="resume-rdv">
                        <b>Demain à 10:00</b>
                        <p>Consultation médicale avec suivi du dossier patient.</p>
                        <div className="timeline-rdv">
                            <span></span>
                            <div>
                                <strong>Dossier prêt</strong>
                                <small>Historique, diagnostic et ordonnance accessibles.</small>
                            </div>
                        </div>
                    </CardContent>
                    <CardFooter className="mini-grille">
                        <div><strong>3</strong><small>Espaces</small></div>
                        <div><strong>24h</strong><small>Suivi</small></div>
                        <div><strong>100%</strong><small>Français</small></div>
                    </CardFooter>
                </Card>
            </section>

            <section className="bandes-fonctions">
                {espaces.map(([Icone, titre, description]) => (
                    <Card className="carte-espace" key={titre}>
                        <CardHeader>
                            <span className="icone-espace"><Icone size={22} /></span>
                            <CardTitle>{titre}</CardTitle>
                            <CardDescription>{description}</CardDescription>
                        </CardHeader>
                        <CardFooter>
                            <Button variant="outline" size="sm" onClick={() => setPage(titre === 'Espace patient' ? 'inscription' : 'connexion')}>
                                Accéder
                            </Button>
                        </CardFooter>
                    </Card>
                ))}
            </section>
        </>
    );
}

function Connexion({ onSubmit, erreur, setErreur, setPage }) {
    const [formulaire, setFormulaire] = useState({ email: 'admin@clinique.test', password: 'password' });
    const [chargement, setChargement] = useState(false);

    const envoyer = async (event) => {
        event.preventDefault();
        setChargement(true);
        setErreur('');
        try {
            await onSubmit(formulaire);
        } catch (exception) {
            setErreur(exception.message);
        } finally {
            setChargement(false);
        }
    };

    return (
        <section className="page-formulaire-publique">
            <form className="formulaire-auth" onSubmit={envoyer}>
                <Card className="connexion">
                    <CardHeader>
                        <CardTitle>Connexion</CardTitle>
                        <CardDescription>Accédez à votre espace sécurisé selon votre rôle.</CardDescription>
                        <CardAction>
                            <Button type="button" variant="link" onClick={() => setPage('inscription')}>Créer un compte</Button>
                        </CardAction>
                    </CardHeader>
                    <CardContent>
                        {erreur && <UiAlert variant="destructive" className="alerte erreur"><AlertDescription>{erreur}</AlertDescription></UiAlert>}
                        <div className="formulaire auth-fields">
                            <Champ label="Email" type="email" value={formulaire.email} onChange={(v) => setFormulaire({ ...formulaire, email: v })} />
                            <Champ label="Mot de passe" type="password" value={formulaire.password} onChange={(v) => setFormulaire({ ...formulaire, password: v })} />
                        </div>
                    </CardContent>
                    <CardFooter className="auth-footer">
                        <Button type="submit" className="w-full" disabled={chargement}>{chargement ? 'Connexion...' : 'Se connecter'}</Button>
                        <div className="comptes-demo">
                            <Button type="button" variant="outline" onClick={() => setFormulaire({ email: 'admin@clinique.test', password: 'password' })}>Administrateur</Button>
                            <Button type="button" variant="outline" onClick={() => setFormulaire({ email: 'nadia@clinique.test', password: 'password' })}>Médecin</Button>
                            <Button type="button" variant="outline" onClick={() => setFormulaire({ email: 'meryem@example.test', password: 'password' })}>Patient</Button>
                        </div>
                    </CardFooter>
                </Card>
            </form>
        </section>
    );
}

function Inscription({ onSubmit, erreur, setErreur, setPage }) {
    const [formulaire, setFormulaire] = useState({
        name: '',
        email: '',
        telephone: '',
        password: '',
        password_confirmation: '',
        date_naissance: '',
        sexe: 'femme',
        adresse: '',
        groupe_sanguin: '',
    });
    const [chargement, setChargement] = useState(false);

    const envoyer = async (event) => {
        event.preventDefault();
        setChargement(true);
        setErreur('');
        try {
            await onSubmit(formulaire);
        } catch (exception) {
            setErreur(exception.message);
        } finally {
            setChargement(false);
        }
    };

    return (
        <section className="page-formulaire-publique">
            <form className="formulaire-auth large-formulaire" onSubmit={envoyer}>
                <Card className="connexion large-formulaire">
                    <CardHeader>
                        <CardTitle>Créer un compte patient</CardTitle>
                        <CardDescription>Votre dossier médical est créé automatiquement après l’inscription.</CardDescription>
                        <CardAction>
                            <Button type="button" variant="link" onClick={() => setPage('connexion')}>Connexion</Button>
                        </CardAction>
                    </CardHeader>
                    <CardContent>
                        {erreur && <UiAlert variant="destructive" className="alerte erreur"><AlertDescription>{erreur}</AlertDescription></UiAlert>}
                        <div className="formulaire grille-formulaire">
                            <Champ label="Nom complet" value={formulaire.name} onChange={(v) => setFormulaire({ ...formulaire, name: v })} />
                            <Champ label="Email" type="email" value={formulaire.email} onChange={(v) => setFormulaire({ ...formulaire, email: v })} />
                            <Champ label="Téléphone" value={formulaire.telephone} onChange={(v) => setFormulaire({ ...formulaire, telephone: v })} />
                            <Champ label="Date de naissance" type="date" value={formulaire.date_naissance} onChange={(v) => setFormulaire({ ...formulaire, date_naissance: v })} />
                            <Select label="Sexe" value={formulaire.sexe} onChange={(v) => setFormulaire({ ...formulaire, sexe: v })} options={[['femme', 'Femme'], ['homme', 'Homme']]} />
                            <Champ label="Groupe sanguin" value={formulaire.groupe_sanguin} onChange={(v) => setFormulaire({ ...formulaire, groupe_sanguin: v })} />
                            <Champ label="Adresse" value={formulaire.adresse} onChange={(v) => setFormulaire({ ...formulaire, adresse: v })} />
                            <Champ label="Mot de passe" type="password" value={formulaire.password} onChange={(v) => setFormulaire({ ...formulaire, password: v })} />
                            <Champ label="Confirmation du mot de passe" type="password" value={formulaire.password_confirmation} onChange={(v) => setFormulaire({ ...formulaire, password_confirmation: v })} />
                        </div>
                    </CardContent>
                    <CardFooter className="auth-footer">
                        <Button type="submit" className="w-full" disabled={chargement}>{chargement ? 'Création...' : 'Créer mon compte'}</Button>
                    </CardFooter>
                </Card>
            </form>
        </section>
    );
}

function Entete({ vue, utilisateur }) {
    const titres = {
        tableau: [`Bonjour ${utilisateur.name}`, 'Vue adaptée à votre rôle et à vos autorisations.'],
        profil: ['Modifier mon profil', 'Mettez à jour vos informations personnelles.'],
        rendezVous: ['Rendez-vous', 'Gestion des réservations et des statuts.'],
        medecins: utilisateur.role === 'administrateur' ? ['Gestion des médecins', 'Ajout et suivi des praticiens.'] : ['Trouver un médecin', 'Rechercher un praticien disponible.'],
        patients: ['Patients', utilisateur.role === 'medecin' ? 'Vos patients suivis par rendez-vous.' : 'Gestion des comptes patients.'],
        dossiers: ['Dossiers médicaux', 'Accès limité selon les autorisations médicales.'],
        consultations: ['Consultations', 'Diagnostic, compte rendu et ordonnances.'],
        ordonnances: ['Ordonnances', 'Ajouter une prescription médicale à une consultation.'],
        parametres: [utilisateur.role === 'medecin' ? 'Mes disponibilités' : 'Paramètres médicaux', 'Créneaux et spécialités.'],
    };

    return (
        <header className="entete">
            <div>
                <p className="surtitre">{libelleRole(utilisateur.role)}</p>
                <h1>{titres[vue][0]}</h1>
                <span>{titres[vue][1]}</span>
            </div>
        </header>
    );
}

function TableauDeBord({ etat, utilisateur }) {
    const stats = etat.tableau.statistiques;
    const cartes = utilisateur.role === 'administrateur'
        ? [['Patients', stats.patients, Users], ['Médecins', stats.medecins, Stethoscope], ['Rendez-vous', stats.rendez_vous, CalendarDays], ['Consultations', stats.consultations, Activity]]
        : utilisateur.role === 'medecin'
            ? [['Mes rendez-vous', stats.mes_rendez_vous, CalendarDays], ['Mes patients', stats.mes_patients, Users], ['Mes consultations', stats.mes_consultations, Activity]]
            : [['Mes rendez-vous', stats.mes_rendez_vous, CalendarDays], ['Mes consultations', stats.mes_consultations, Activity], ['Médecins disponibles', stats.medecins_disponibles, Stethoscope]];

    return (
        <>
            <section className="statistiques">
                {cartes.map(([titre, valeur, Icone]) => <CarteStat key={titre} icone={Icone} titre={titre} valeur={valeur} />)}
            </section>
            <Panneau titre="Prochains rendez-vous" description="Créneaux confirmés ou en attente">
                <Tableau colonnes={utilisateur.role === 'patient' ? ['Médecin', 'Date', 'Motif', 'Statut'] : ['Patient', 'Médecin', 'Date', 'Motif', 'Statut']}>
                    {etat.rendezVous.filter((rdv) => ['en_attente', 'confirme'].includes(rdv.statut)).map((rdv) => (
                        <tr key={rdv.id}>
                            {utilisateur.role !== 'patient' && <td>{rdv.patient.name}</td>}
                            <td>{rdv.medecin.name}</td>
                            <td>{dateFr(rdv.date_heure)}</td>
                            <td>{rdv.motif}</td>
                            <td><Badge statut={rdv.statut} /></td>
                        </tr>
                    ))}
                </Tableau>
            </Panneau>
        </>
    );
}

function RendezVous({ etat, utilisateur, token, action }) {
    const [formulaire, setFormulaire] = useState({
        patient_id: etat.patients[0]?.id ?? '',
        doctor_id: etat.medecins[0]?.id ?? '',
        date_heure: valeurInitiale(),
        motif: 'Consultation médicale',
        commentaire: '',
    });

    const peutCreer = utilisateur.role !== 'medecin';

    return (
        <section className="grille deux">
            {peutCreer && (
                <Panneau titre="Réserver un rendez-vous" description="Le créneau doit être disponible chez le médecin">
                    <form className="formulaire" onSubmit={(event) => {
                        event.preventDefault();
                        const payload = utilisateur.role === 'patient' ? { ...formulaire, patient_id: undefined } : formulaire;
                        action(api('/api/rendez-vous', 'POST', payload, token), 'Rendez-vous créé avec succès.');
                    }}>
                        {utilisateur.role === 'administrateur' && <Select label="Patient" value={formulaire.patient_id} onChange={(v) => setFormulaire({ ...formulaire, patient_id: v })} options={etat.patients.map((p) => [p.id, p.name])} />}
                        <Select label="Médecin" value={formulaire.doctor_id} onChange={(v) => setFormulaire({ ...formulaire, doctor_id: v })} options={etat.medecins.map((m) => [m.id, `${m.name} - ${m.profil_medecin?.specialite?.nom ?? ''}`])} />
                        <Champ label="Date et heure" type="datetime-local" value={formulaire.date_heure} onChange={(v) => setFormulaire({ ...formulaire, date_heure: v })} />
                        <Champ label="Motif" value={formulaire.motif} onChange={(v) => setFormulaire({ ...formulaire, motif: v })} />
                        <Zone label="Commentaire" value={formulaire.commentaire} onChange={(v) => setFormulaire({ ...formulaire, commentaire: v })} />
                        <Button className="bouton-principal"><Plus size={18} /> Réserver</Button>
                    </form>
                </Panneau>
            )}
            <Panneau titre={utilisateur.role === 'patient' ? 'Mes rendez-vous' : 'Liste des rendez-vous'} description="Suivi des statuts">
                <Tableau colonnes={utilisateur.role === 'patient' ? ['Médecin', 'Date', 'Motif', 'Statut'] : ['Patient', 'Médecin', 'Date', 'Motif', 'Statut', 'Actions']}>
                    {etat.rendezVous.map((rdv) => (
                        <tr key={rdv.id}>
                            {utilisateur.role !== 'patient' && <td>{rdv.patient.name}</td>}
                            <td>{rdv.medecin.name}</td>
                            <td>{dateFr(rdv.date_heure)}</td>
                            <td>{rdv.motif}</td>
                            <td><Badge statut={rdv.statut} /></td>
                            {utilisateur.role !== 'patient' && (
                                <td className="actions">
                                    <Button variant="outline" size="sm" onClick={() => action(api(`/api/rendez-vous/${rdv.id}/statut`, 'PATCH', { statut: 'confirme' }, token), 'Rendez-vous confirmé.')}>Confirmer</Button>
                                    <Button variant="outline" size="sm" onClick={() => action(api(`/api/rendez-vous/${rdv.id}/statut`, 'PATCH', { statut: 'annule' }, token), 'Rendez-vous annulé.')}>Annuler</Button>
                                </td>
                            )}
                        </tr>
                    ))}
                </Tableau>
            </Panneau>
        </section>
    );
}

function Profil({ utilisateur, token, action, setUtilisateur }) {
    const [formulaire, setFormulaire] = useState({
        name: utilisateur.name ?? '',
        email: utilisateur.email ?? '',
        telephone: utilisateur.telephone ?? '',
        date_naissance: utilisateur.profil_patient?.date_naissance?.slice(0, 10) ?? '',
        sexe: utilisateur.profil_patient?.sexe ?? 'femme',
        adresse: utilisateur.profil_patient?.adresse ?? '',
        groupe_sanguin: utilisateur.profil_patient?.groupe_sanguin ?? '',
        adresse_cabinet: utilisateur.profil_medecin?.adresse_cabinet ?? '',
        duree_consultation: utilisateur.profil_medecin?.duree_consultation ?? 30,
        tarif_consultation: utilisateur.profil_medecin?.tarif_consultation ?? 0,
        password: '',
        password_confirmation: '',
    });

    const enregistrer = async (event) => {
        event.preventDefault();
        await action(
            api('/api/profil', 'PATCH', formulaire, token).then((payload) => {
                setUtilisateur(payload.utilisateur);
                return payload;
            }),
            'Profil modifié avec succès.'
        );
    };

    return (
        <Panneau titre="Informations du profil" description="Les changements sont enregistrés dans votre compte sécurisé">
            <form className="formulaire grille-formulaire" onSubmit={enregistrer}>
                <Champ label="Nom complet" value={formulaire.name} onChange={(v) => setFormulaire({ ...formulaire, name: v })} />
                <Champ label="Email" type="email" value={formulaire.email} onChange={(v) => setFormulaire({ ...formulaire, email: v })} />
                <Champ label="Téléphone" value={formulaire.telephone} onChange={(v) => setFormulaire({ ...formulaire, telephone: v })} />

                {utilisateur.role === 'patient' && (
                    <>
                        <Champ label="Date de naissance" type="date" value={formulaire.date_naissance} onChange={(v) => setFormulaire({ ...formulaire, date_naissance: v })} />
                        <Select label="Sexe" value={formulaire.sexe} onChange={(v) => setFormulaire({ ...formulaire, sexe: v })} options={[['femme', 'Femme'], ['homme', 'Homme']]} />
                        <Champ label="Adresse" value={formulaire.adresse} onChange={(v) => setFormulaire({ ...formulaire, adresse: v })} />
                        <Champ label="Groupe sanguin" value={formulaire.groupe_sanguin} onChange={(v) => setFormulaire({ ...formulaire, groupe_sanguin: v })} />
                    </>
                )}

                {utilisateur.role === 'medecin' && (
                    <>
                        <Champ label="Adresse du cabinet" value={formulaire.adresse_cabinet} onChange={(v) => setFormulaire({ ...formulaire, adresse_cabinet: v })} />
                        <Champ label="Durée consultation" type="number" value={formulaire.duree_consultation} onChange={(v) => setFormulaire({ ...formulaire, duree_consultation: v })} />
                        <Champ label="Tarif consultation" type="number" value={formulaire.tarif_consultation} onChange={(v) => setFormulaire({ ...formulaire, tarif_consultation: v })} />
                    </>
                )}

                <Champ label="Nouveau mot de passe" type="password" value={formulaire.password} onChange={(v) => setFormulaire({ ...formulaire, password: v })} />
                <Champ label="Confirmation mot de passe" type="password" value={formulaire.password_confirmation} onChange={(v) => setFormulaire({ ...formulaire, password_confirmation: v })} />
                <Button className="bouton-principal plein">Enregistrer les modifications</Button>
            </form>
        </Panneau>
    );
}

function Medecins({ etat, utilisateur, token, action, recherche, setRecherche }) {
    const [formulaire, setFormulaire] = useState({ name: '', email: '', telephone: '', specialty_id: etat.specialites[0]?.id ?? '', numero_ordre: '', adresse_cabinet: '', duree_consultation: 30, tarif_consultation: 250 });
    const medecins = etat.medecins.filter((m) => `${m.name} ${m.email} ${m.profil_medecin?.specialite?.nom ?? ''}`.toLowerCase().includes(recherche.toLowerCase()));

    return (
        <section className="grille deux">
            {utilisateur.role === 'administrateur' && (
                <Panneau titre="Ajouter un médecin" description="Création du compte médecin">
                    <form className="formulaire" onSubmit={(event) => {
                        event.preventDefault();
                        action(api('/api/medecins', 'POST', formulaire, token), 'Médecin ajouté avec succès.');
                        setFormulaire({ ...formulaire, name: '', email: '', telephone: '', numero_ordre: '', adresse_cabinet: '' });
                    }}>
                        <Champ label="Nom complet" value={formulaire.name} onChange={(v) => setFormulaire({ ...formulaire, name: v })} />
                        <Champ label="Email" type="email" value={formulaire.email} onChange={(v) => setFormulaire({ ...formulaire, email: v })} />
                        <Champ label="Téléphone" value={formulaire.telephone} onChange={(v) => setFormulaire({ ...formulaire, telephone: v })} />
                        <Select label="Spécialité" value={formulaire.specialty_id} onChange={(v) => setFormulaire({ ...formulaire, specialty_id: v })} options={etat.specialites.map((s) => [s.id, s.nom])} />
                        <Champ label="Numéro d'ordre" value={formulaire.numero_ordre} onChange={(v) => setFormulaire({ ...formulaire, numero_ordre: v })} />
                        <Champ label="Adresse du cabinet" value={formulaire.adresse_cabinet} onChange={(v) => setFormulaire({ ...formulaire, adresse_cabinet: v })} />
                        <Champ label="Durée consultation" type="number" value={formulaire.duree_consultation} onChange={(v) => setFormulaire({ ...formulaire, duree_consultation: v })} />
                        <Champ label="Tarif DH" type="number" value={formulaire.tarif_consultation} onChange={(v) => setFormulaire({ ...formulaire, tarif_consultation: v })} />
                        <Button className="bouton-principal"><UserRoundPlus size={18} /> Ajouter</Button>
                    </form>
                </Panneau>
            )}
            <Panneau titre={utilisateur.role === 'patient' ? 'Médecins disponibles' : 'Médecins'} description="Recherche par nom ou spécialité">
                <Recherche valeur={recherche} onChange={setRecherche} />
                <div className="liste-cartes">
                    {medecins.map((medecin) => (
                        <article className="item" key={medecin.id}>
                            <span className="avatar">{initiales(medecin.name)}</span>
                            <div>
                                <strong>{medecin.name}</strong>
                                <small>{medecin.profil_medecin?.specialite?.nom} - {medecin.email}</small>
                                <small>{medecin.profil_medecin?.adresse_cabinet}</small>
                            </div>
                            {utilisateur.role === 'administrateur' ? (
                                <Button variant="destructive" size="icon" className="icone-danger" onClick={() => action(api(`/api/medecins/${medecin.id}`, 'DELETE', null, token), 'Médecin supprimé.')}><Trash2 size={18} /></Button>
                            ) : <b>{Number(medecin.profil_medecin?.tarif_consultation ?? 0)} DH</b>}
                        </article>
                    ))}
                </div>
            </Panneau>
        </section>
    );
}

function Patients({ etat, utilisateur, token, action, recherche, setRecherche }) {
    const [formulaire, setFormulaire] = useState({ name: '', email: '', telephone: '', date_naissance: '', sexe: 'femme', adresse: '', groupe_sanguin: '' });
    const patients = etat.patients.filter((p) => `${p.name} ${p.email}`.toLowerCase().includes(recherche.toLowerCase()));

    return (
        <section className="grille deux">
            {utilisateur.role === 'administrateur' && (
                <Panneau titre="Ajouter un patient" description="Création du compte et du dossier médical">
                    <form className="formulaire" onSubmit={(event) => {
                        event.preventDefault();
                        action(api('/api/patients', 'POST', formulaire, token), 'Patient ajouté avec dossier médical.');
                        setFormulaire({ name: '', email: '', telephone: '', date_naissance: '', sexe: 'femme', adresse: '', groupe_sanguin: '' });
                    }}>
                        <Champ label="Nom complet" value={formulaire.name} onChange={(v) => setFormulaire({ ...formulaire, name: v })} />
                        <Champ label="Email" type="email" value={formulaire.email} onChange={(v) => setFormulaire({ ...formulaire, email: v })} />
                        <Champ label="Téléphone" value={formulaire.telephone} onChange={(v) => setFormulaire({ ...formulaire, telephone: v })} />
                        <Champ label="Date de naissance" type="date" value={formulaire.date_naissance} onChange={(v) => setFormulaire({ ...formulaire, date_naissance: v })} />
                        <Select label="Sexe" value={formulaire.sexe} onChange={(v) => setFormulaire({ ...formulaire, sexe: v })} options={[['femme', 'Femme'], ['homme', 'Homme']]} />
                        <Champ label="Adresse" value={formulaire.adresse} onChange={(v) => setFormulaire({ ...formulaire, adresse: v })} />
                        <Champ label="Groupe sanguin" value={formulaire.groupe_sanguin} onChange={(v) => setFormulaire({ ...formulaire, groupe_sanguin: v })} />
                        <Button className="bouton-principal"><Plus size={18} /> Ajouter</Button>
                    </form>
                </Panneau>
            )}
            <Panneau titre={utilisateur.role === 'medecin' ? 'Mes patients' : 'Patients'} description="Liste autorisée selon votre rôle">
                <Recherche valeur={recherche} onChange={setRecherche} />
                <Tableau colonnes={['Nom', 'Email', 'Téléphone', 'Groupe', utilisateur.role === 'administrateur' ? 'Actions' : '']}>
                    {patients.map((patient) => (
                        <tr key={patient.id}>
                            <td>{patient.name}</td>
                            <td>{patient.email}</td>
                            <td>{patient.telephone}</td>
                            <td>{patient.profil_patient?.groupe_sanguin}</td>
                            <td>{utilisateur.role === 'administrateur' && <Button variant="destructive" size="sm" className="danger" onClick={() => action(api(`/api/patients/${patient.id}`, 'DELETE', null, token), 'Patient supprimé.')}>Supprimer</Button>}</td>
                        </tr>
                    ))}
                </Tableau>
            </Panneau>
        </section>
    );
}

function Dossiers({ etat, utilisateur, token, action }) {
    const [selection, setSelection] = useState(etat.dossiers[0]?.id ?? '');
    const dossier = etat.dossiers.find((d) => String(d.id) === String(selection));
    const [formulaire, setFormulaire] = useState(dossier ?? {});

    useEffect(() => setFormulaire(dossier ?? {}), [selection, dossier?.updated_at]);

    if (!dossier) return <Panneau titre="Dossier médical"><p>Aucun dossier médical disponible.</p></Panneau>;

    const telechargerPdf = async () => {
        const blob = await apiBlob(`/api/dossiers-medicaux/${dossier.id}/pdf`, token);
        const url = URL.createObjectURL(blob);
        const lien = document.createElement('a');
        lien.href = url;
        lien.download = `dossier-medical-${dossier.patient.name.replaceAll(' ', '-')}.pdf`;
        document.body.appendChild(lien);
        lien.click();
        lien.remove();
        URL.revokeObjectURL(url);
    };

    return (
        <section className="grille deux">
            <Panneau titre={utilisateur.role === 'patient' ? 'Mon dossier médical' : 'Modifier un dossier'} description={dossier.patient.name}>
                <div className="actions-panneau">
                    <Button type="button" variant="outline" className="secondaire" onClick={telechargerPdf}>Télécharger le dossier PDF</Button>
                </div>
                <form className="formulaire" onSubmit={(event) => {
                    event.preventDefault();
                    if (utilisateur.role !== 'patient') action(api(`/api/dossiers-medicaux/${dossier.id}`, 'PATCH', formulaire, token), 'Dossier médical mis à jour.');
                }}>
                    {etat.dossiers.length > 1 && <Select label="Patient" value={selection} onChange={setSelection} options={etat.dossiers.map((d) => [d.id, d.patient.name])} />}
                    <Zone label="Antécédents" value={formulaire.antecedents ?? ''} onChange={(v) => setFormulaire({ ...formulaire, antecedents: v })} disabled={utilisateur.role === 'patient'} />
                    <Zone label="Allergies" value={formulaire.allergies ?? ''} onChange={(v) => setFormulaire({ ...formulaire, allergies: v })} disabled={utilisateur.role === 'patient'} />
                    <Zone label="Traitements en cours" value={formulaire.traitements_en_cours ?? ''} onChange={(v) => setFormulaire({ ...formulaire, traitements_en_cours: v })} disabled={utilisateur.role === 'patient'} />
                    <Zone label="Notes confidentielles" value={formulaire.notes_confidentielles ?? ''} onChange={(v) => setFormulaire({ ...formulaire, notes_confidentielles: v })} disabled={utilisateur.role === 'patient'} />
                    {utilisateur.role !== 'patient' && <Button className="bouton-principal">Mettre à jour</Button>}
                </form>
            </Panneau>
            <Panneau titre="Historique des consultations" description="Consultations liées au dossier">
                <div className="liste-cartes">
                    {dossier.consultations.map((consultation) => (
                        <article className="item vertical" key={consultation.id}>
                            <strong>{consultation.diagnostic}</strong>
                            <small>{consultation.rendez_vous?.medecin?.name}</small>
                            <p>{consultation.compte_rendu}</p>
                        </article>
                    ))}
                </div>
            </Panneau>
        </section>
    );
}

function Consultations({ etat, utilisateur, token, action }) {
    const rendezVousEligibles = etat.rendezVous.filter((rdv) => rdv.statut !== 'annule' && !etat.consultations.some((c) => c.appointment_id === rdv.id));
    const [formulaire, setFormulaire] = useState({ appointment_id: rendezVousEligibles[0]?.id ?? '', diagnostic: '', compte_rendu: '', recommandations: '', ordonnances: [{ medicament: '', dosage: '', frequence: '', duree: '', instructions: '' }] });
    const peutCreer = utilisateur.role !== 'patient';

    const changerOrdonnance = (index, champ, valeur) => {
        const ordonnances = [...formulaire.ordonnances];
        ordonnances[index] = { ...ordonnances[index], [champ]: valeur };
        setFormulaire({ ...formulaire, ordonnances });
    };

    return (
        <section className="grille deux">
            {peutCreer && (
                <Panneau titre="Nouvelle consultation" description="Diagnostic, compte rendu et ordonnance">
                    <form className="formulaire" onSubmit={(event) => {
                        event.preventDefault();
                        const payload = { ...formulaire, ordonnances: formulaire.ordonnances.filter((o) => o.medicament && o.dosage && o.frequence && o.duree) };
                        action(api('/api/consultations', 'POST', payload, token), 'Consultation enregistrée et rendez-vous terminé.');
                    }}>
                        <Select label="Rendez-vous" value={formulaire.appointment_id} onChange={(v) => setFormulaire({ ...formulaire, appointment_id: v })} options={rendezVousEligibles.map((r) => [r.id, `${r.patient.name} avec ${r.medecin.name} - ${dateFr(r.date_heure)}`])} />
                        <Zone label="Diagnostic" value={formulaire.diagnostic} onChange={(v) => setFormulaire({ ...formulaire, diagnostic: v })} />
                        <Zone label="Compte rendu" value={formulaire.compte_rendu} onChange={(v) => setFormulaire({ ...formulaire, compte_rendu: v })} />
                        <Zone label="Recommandations" value={formulaire.recommandations} onChange={(v) => setFormulaire({ ...formulaire, recommandations: v })} />
                        <h3>Ordonnance</h3>
                        {formulaire.ordonnances.map((ordonnance, index) => (
                            <div className="bloc-ordonnance" key={index}>
                                <Champ label="Médicament" value={ordonnance.medicament} onChange={(v) => changerOrdonnance(index, 'medicament', v)} />
                                <Champ label="Dosage" value={ordonnance.dosage} onChange={(v) => changerOrdonnance(index, 'dosage', v)} />
                                <Champ label="Fréquence" value={ordonnance.frequence} onChange={(v) => changerOrdonnance(index, 'frequence', v)} />
                                <Champ label="Durée" value={ordonnance.duree} onChange={(v) => changerOrdonnance(index, 'duree', v)} />
                            </div>
                        ))}
                        <Button type="button" variant="outline" className="secondaire" onClick={() => setFormulaire({ ...formulaire, ordonnances: [...formulaire.ordonnances, { medicament: '', dosage: '', frequence: '', duree: '', instructions: '' }] })}>Ajouter une ligne</Button>
                        <Button className="bouton-principal">Enregistrer la consultation</Button>
                    </form>
                </Panneau>
            )}
            <Panneau titre={utilisateur.role === 'patient' ? 'Mes consultations' : 'Consultations enregistrées'} description="Historique médical">
                <div className="liste-cartes">
                    {etat.consultations.map((consultation) => (
                        <CarteConsultation key={consultation.id} consultation={consultation} utilisateur={utilisateur} token={token} action={action} />
                    ))}
                </div>
            </Panneau>
        </section>
    );
}

function CarteConsultation({ consultation, utilisateur, token, action }) {
    const [diagnostic, setDiagnostic] = useState({
        diagnostic: consultation.diagnostic ?? '',
        compte_rendu: consultation.compte_rendu ?? '',
        recommandations: consultation.recommandations ?? '',
    });
    const [ordonnance, setOrdonnance] = useState({ medicament: '', dosage: '', frequence: '', duree: '', instructions: '' });
    const peutModifier = utilisateur.role !== 'patient';

    const telechargerOrdonnance = async (ordonnance) => {
        const blob = await apiBlob(`/api/ordonnances/${ordonnance.id}/pdf`, token);
        const url = URL.createObjectURL(blob);
        const lien = document.createElement('a');
        lien.href = url;
        lien.download = `ordonnance-${ordonnance.id}.pdf`;
        document.body.appendChild(lien);
        lien.click();
        lien.remove();
        URL.revokeObjectURL(url);
    };

    return (
        <article className="item vertical consultation-card">
            <strong>{utilisateur.role !== 'patient' ? consultation.rendez_vous.patient.name : consultation.rendez_vous.medecin.name}</strong>
            <small>Ordonnances : {consultation.ordonnances.length}</small>

            {peutModifier ? (
                <div className="formulaire compact">
                    <Zone label="Diagnostic" value={diagnostic.diagnostic} onChange={(v) => setDiagnostic({ ...diagnostic, diagnostic: v })} />
                    <Zone label="Compte rendu" value={diagnostic.compte_rendu ?? ''} onChange={(v) => setDiagnostic({ ...diagnostic, compte_rendu: v })} />
                    <Zone label="Recommandations" value={diagnostic.recommandations ?? ''} onChange={(v) => setDiagnostic({ ...diagnostic, recommandations: v })} />
                    <Button variant="outline" className="secondaire" onClick={() => action(api(`/api/consultations/${consultation.id}`, 'PATCH', diagnostic, token), 'Diagnostic modifié avec succès.')}>Modifier le diagnostic</Button>

                    <div className="bloc-ordonnance">
                        <Champ label="Médicament" value={ordonnance.medicament} onChange={(v) => setOrdonnance({ ...ordonnance, medicament: v })} />
                        <Champ label="Dosage" value={ordonnance.dosage} onChange={(v) => setOrdonnance({ ...ordonnance, dosage: v })} />
                        <Champ label="Fréquence" value={ordonnance.frequence} onChange={(v) => setOrdonnance({ ...ordonnance, frequence: v })} />
                        <Champ label="Durée" value={ordonnance.duree} onChange={(v) => setOrdonnance({ ...ordonnance, duree: v })} />
                    </div>
                    <Button className="bouton-principal" onClick={() => action(api(`/api/consultations/${consultation.id}/ordonnances`, 'POST', ordonnance, token), 'Ordonnance ajoutée avec succès.')}>Ajouter ordonnance</Button>
                </div>
            ) : (
                <div className="liste-cartes">
                    <p>{consultation.diagnostic}</p>
                    {consultation.ordonnances.map((ordonnance) => (
                        <article className="item vertical ordonnance-patient" key={ordonnance.id}>
                            <strong>{ordonnance.medicament}</strong>
                            <small>{ordonnance.dosage} - {ordonnance.frequence} - {ordonnance.duree}</small>
                            <p>{ordonnance.instructions || 'Aucune instruction particulière.'}</p>
                            <Button variant="outline" className="secondaire" onClick={() => telechargerOrdonnance(ordonnance)}>Télécharger ordonnance PDF</Button>
                        </article>
                    ))}
                    {consultation.ordonnances.length === 0 && <small>Aucune ordonnance disponible pour cette consultation.</small>}
                </div>
            )}
        </article>
    );
}

function Ordonnances({ etat, utilisateur, token, action }) {
    const consultations = etat.consultations ?? [];
    const [formulaire, setFormulaire] = useState({
        consultation_id: consultations[0]?.id ?? '',
        medicament: '',
        dosage: '',
        frequence: '',
        duree: '',
        instructions: '',
    });

    if (utilisateur.role === 'patient') {
        return <Panneau titre="Accès refusé"><p>Les ordonnances sont ajoutées uniquement par un médecin.</p></Panneau>;
    }

    const consultationSelectionnee = consultations.find((consultation) => String(consultation.id) === String(formulaire.consultation_id));

    return (
        <section className="grille deux">
            <Panneau titre="Ajouter une ordonnance" description="Sélectionnez une consultation puis saisissez la prescription">
                <form className="formulaire" onSubmit={(event) => {
                    event.preventDefault();
                    action(
                        api(`/api/consultations/${formulaire.consultation_id}/ordonnances`, 'POST', {
                            medicament: formulaire.medicament,
                            dosage: formulaire.dosage,
                            frequence: formulaire.frequence,
                            duree: formulaire.duree,
                            instructions: formulaire.instructions,
                        }, token),
                        'Ordonnance ajoutée avec succès.'
                    );
                    setFormulaire({ ...formulaire, medicament: '', dosage: '', frequence: '', duree: '', instructions: '' });
                }}>
                    <Select
                        label="Consultation"
                        value={formulaire.consultation_id}
                        onChange={(v) => setFormulaire({ ...formulaire, consultation_id: v })}
                        options={consultations.map((consultation) => [
                            consultation.id,
                            `${consultation.rendez_vous.patient.name} - ${consultation.diagnostic}`,
                        ])}
                    />
                    <Champ label="Médicament" value={formulaire.medicament} onChange={(v) => setFormulaire({ ...formulaire, medicament: v })} />
                    <Champ label="Dosage" value={formulaire.dosage} onChange={(v) => setFormulaire({ ...formulaire, dosage: v })} />
                    <Champ label="Fréquence" value={formulaire.frequence} onChange={(v) => setFormulaire({ ...formulaire, frequence: v })} />
                    <Champ label="Durée" value={formulaire.duree} onChange={(v) => setFormulaire({ ...formulaire, duree: v })} />
                    <Zone label="Instructions" value={formulaire.instructions} onChange={(v) => setFormulaire({ ...formulaire, instructions: v })} />
                    <Button className="bouton-principal">Ajouter ordonnance</Button>
                </form>
            </Panneau>

            <Panneau titre="Ordonnances existantes" description={consultationSelectionnee ? consultationSelectionnee.rendez_vous.patient.name : 'Aucune consultation sélectionnée'}>
                <div className="liste-cartes">
                    {(consultationSelectionnee?.ordonnances ?? []).map((ordonnance) => (
                        <article className="item vertical" key={ordonnance.id}>
                            <strong>{ordonnance.medicament}</strong>
                            <small>{ordonnance.dosage} - {ordonnance.frequence} - {ordonnance.duree}</small>
                            <p>{ordonnance.instructions || 'Aucune instruction particulière.'}</p>
                        </article>
                    ))}
                    {consultationSelectionnee && consultationSelectionnee.ordonnances.length === 0 && (
                        <p>Aucune ordonnance enregistrée pour cette consultation.</p>
                    )}
                </div>
            </Panneau>
        </section>
    );
}

function Parametres({ etat, utilisateur, token, action }) {
    const [specialite, setSpecialite] = useState({ nom: '', description: '' });
    const [disponibilite, setDisponibilite] = useState({ doctor_id: utilisateur.role === 'medecin' ? utilisateur.id : etat.medecins[0]?.id ?? '', jour_semaine: 1, heure_debut: '09:00', heure_fin: '17:00', actif: true });

    return (
        <section className="grille deux">
            {utilisateur.role === 'administrateur' && (
                <Panneau titre="Spécialités" description="Ajouter et gérer les spécialités">
                    <form className="formulaire compact" onSubmit={(event) => {
                        event.preventDefault();
                        action(api('/api/specialites', 'POST', specialite, token), 'Spécialité ajoutée.');
                        setSpecialite({ nom: '', description: '' });
                    }}>
                        <Champ label="Nom" value={specialite.nom} onChange={(v) => setSpecialite({ ...specialite, nom: v })} />
                        <Zone label="Description" value={specialite.description} onChange={(v) => setSpecialite({ ...specialite, description: v })} />
                        <Button className="bouton-principal">Ajouter</Button>
                    </form>
                    <Tableau colonnes={['Spécialité', 'Médecins', 'Actions']}>
                        {etat.specialites.map((s) => (
                            <tr key={s.id}><td>{s.nom}</td><td>{s.medecins_count}</td><td><Button variant="destructive" size="sm" className="danger" onClick={() => action(api(`/api/specialites/${s.id}`, 'DELETE', null, token), 'Spécialité supprimée.')}>Supprimer</Button></td></tr>
                        ))}
                    </Tableau>
                </Panneau>
            )}
            <Panneau titre="Disponibilités" description="Créneaux hebdomadaires">
                <form className="formulaire compact" onSubmit={(event) => {
                    event.preventDefault();
                    action(api('/api/disponibilites', 'POST', disponibilite, token), 'Disponibilité ajoutée.');
                }}>
                    {utilisateur.role === 'administrateur' && <Select label="Médecin" value={disponibilite.doctor_id} onChange={(v) => setDisponibilite({ ...disponibilite, doctor_id: v })} options={etat.medecins.map((m) => [m.id, m.name])} />}
                    <Select label="Jour" value={disponibilite.jour_semaine} onChange={(v) => setDisponibilite({ ...disponibilite, jour_semaine: v })} options={Object.entries(jours)} />
                    <Champ label="Début" type="time" value={disponibilite.heure_debut} onChange={(v) => setDisponibilite({ ...disponibilite, heure_debut: v })} />
                    <Champ label="Fin" type="time" value={disponibilite.heure_fin} onChange={(v) => setDisponibilite({ ...disponibilite, heure_fin: v })} />
                    <Button className="bouton-principal">Ajouter</Button>
                </form>
                <Tableau colonnes={['Médecin', 'Jour', 'Créneau', 'Actions']}>
                    {etat.disponibilites.map((d) => (
                        <tr key={d.id}><td>{d.medecin.name}</td><td>{jours[d.jour_semaine]}</td><td>{d.heure_debut.slice(0, 5)} - {d.heure_fin.slice(0, 5)}</td><td><Button variant="destructive" size="sm" className="danger" onClick={() => action(api(`/api/disponibilites/${d.id}`, 'DELETE', null, token), 'Disponibilité supprimée.')}>Supprimer</Button></td></tr>
                    ))}
                </Tableau>
            </Panneau>
        </section>
    );
}

function Panneau({ titre, description, children }) {
    return (
        <Card className="panneau">
            <CardHeader className="titre-panneau">
                <div>
                    <CardTitle><h2>{titre}</h2></CardTitle>
                    {description && <CardDescription><p>{description}</p></CardDescription>}
                </div>
            </CardHeader>
            <CardContent>{children}</CardContent>
        </Card>
    );
}

function CarteStat({ icone: Icone, titre, valeur }) {
    return <Card className="carte-stat"><span><Icone size={21} /></span><div><strong>{valeur}</strong><small>{titre}</small></div></Card>;
}

function Tableau({ colonnes, children }) {
    return (
        <div className="table-wrapper">
            <UiTable>
                <TableHeader>
                    <TableRow>{colonnes.filter(Boolean).map((colonne) => <TableHead key={colonne}>{colonne}</TableHead>)}</TableRow>
                </TableHeader>
                <TableBody>{children}</TableBody>
            </UiTable>
        </div>
    );
}

function Champ({ label, value, onChange, type = 'text', disabled = false }) {
    return <Label><span>{label}</span><Input disabled={disabled} required={type !== 'date'} type={type} value={value ?? ''} onChange={(event) => onChange(event.target.value)} /></Label>;
}

function Zone({ label, value, onChange, disabled = false }) {
    return <Label><span>{label}</span><Textarea disabled={disabled} value={value ?? ''} onChange={(event) => onChange(event.target.value)} /></Label>;
}

function Select({ label, value, onChange, options }) {
    return <label><span>{label}</span><select required value={value ?? ''} onChange={(event) => onChange(event.target.value)}>{options.map(([valeur, texte]) => <option key={valeur} value={valeur}>{texte}</option>)}</select></label>;
}

function Recherche({ valeur, onChange }) {
    return <label className="champ-recherche"><Search size={18} /><input value={valeur} onChange={(event) => onChange(event.target.value)} placeholder="Rechercher" /></label>;
}

function Badge({ statut }) {
    return <UiBadge className={`badge ${statut}`}>{statuts[statut]}</UiBadge>;
}

async function chargerDonnees(token, utilisateur) {
    const [tableau, medecins, specialites, disponibilites, rendezVous, dossiers, consultations] = await Promise.all([
        api('/api/tableau-de-bord', 'GET', null, token),
        api('/api/medecins', 'GET', null, token),
        api('/api/specialites', 'GET', null, token),
        api('/api/disponibilites', 'GET', null, token),
        api('/api/rendez-vous', 'GET', null, token),
        api('/api/dossiers-medicaux', 'GET', null, token),
        api('/api/consultations', 'GET', null, token),
    ]);

    let patients = [];
    if (utilisateur.role === 'administrateur') patients = await api('/api/patients', 'GET', null, token);
    if (utilisateur.role === 'medecin') patients = await api('/api/patients-medecin', 'GET', null, token);

    return { tableau, medecins, patients, specialites, disponibilites, rendezVous, dossiers, consultations };
}

async function api(url, method = 'GET', data = null, token = '') {
    const headers = { Accept: 'application/json', 'Content-Type': 'application/json' };
    if (token) headers.Authorization = `Bearer ${token}`;
    const body = data ? JSON.stringify(Object.fromEntries(Object.entries(data).filter(([, valeur]) => valeur !== undefined))) : null;
    const endpoint = url.startsWith('/api/') ? `${API_URL}${url.slice(4)}` : url;
    const reponse = await fetch(endpoint, { method, headers, body });
    const payload = await reponse.json().catch(() => ({}));
    if (!reponse.ok) {
        const details = payload.errors ? Object.values(payload.errors).flat().join(' ') : payload.message;
        throw new Error(details || 'Une erreur est survenue.');
    }
    return payload;
}

async function apiBlob(url, token = '') {
    const headers = { Accept: 'application/pdf' };
    if (token) headers.Authorization = `Bearer ${token}`;
    const endpoint = url.startsWith('/api/') ? `${API_URL}${url.slice(4)}` : url;
    const reponse = await fetch(endpoint, { headers });

    if (!reponse.ok) {
        throw new Error('Le téléchargement du PDF a échoué.');
    }

    return reponse.blob();
}

function valeurInitiale() {
    const date = new Date();
    date.setDate(date.getDate() + 1);
    while ([0, 6].includes(date.getDay())) {
        date.setDate(date.getDate() + 1);
    }
    date.setHours(10, 0, 0, 0);
    return date.toISOString().slice(0, 16);
}

function dateFr(valeur) {
    return new Date(valeur).toLocaleString('fr-FR', { dateStyle: 'short', timeStyle: 'short' });
}

function initiales(nom) {
    return nom.split(' ').slice(0, 2).map((partie) => partie[0]).join('').toUpperCase();
}

function libelleRole(role) {
    return role === 'administrateur' ? 'Espace administrateur' : role === 'medecin' ? 'Espace médecin' : 'Espace patient';
}

createRoot(document.getElementById('root')).render(<App />);
