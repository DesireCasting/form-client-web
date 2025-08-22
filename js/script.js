// Config API Google
const CLIENT_ID = '146611003409-hfu9f2ri6i1tah141t1q9puuhedtq0ht.apps.googleusercontent.com';
const API_KEY = 'VAIzaSyAgAyrafMuFg5Zu9GCXRsf4QaZH4YYgPi8';
const DISCOVERY_DOCS = ['https://www.googleapis.com/discovery/v1/apis/drive/v3/rest'];
const SCOPES = 'https://www.googleapis.com/auth/drive.file';

function handleClientLoad() {
    gapi.load('client:auth2', initClient);
}

function initClient() {
    gapi.client.init({
        apiKey: API_KEY,
        clientId: CLIENT_ID,
        discoveryDocs: DISCOVERY_DOCS,
        scope: SCOPES
    });
}

function authenticate() {
    return gapi.auth2.getAuthInstance().signIn();
}

function loadClient() {
    return gapi.client.load('drive', 'v3');
}

async function uploadFile(file) {
    const metadata = {
        name: file.name,
        mimeType: file.type
    };
    const accessToken = gapi.auth.getToken().access_token;
    const form = new FormData();
    form.append('metadata', new Blob([JSON.stringify(metadata)], { type: 'application/json' }));
    form.append('file', file);

    const response = await fetch('https://www.googleapis.com/upload/drive/v3/files?uploadType=multipart&fields=id', {
        method: 'POST',
        headers: new Headers({ 'Authorization': 'Bearer ' + accessToken }),
        body: form
    });
    const data = await response.json();
    return data.id;
}

window.onload = () => {
    handleClientLoad();

    document.getElementById('contactForm').addEventListener('submit', async function (e) {
        e.preventDefault();

        if (!this.checkValidity()) {
            alert("Veuillez remplir tous les champs obligatoires.");
            return;
        }

        try {
            await authenticate();
            await loadClient();

            const portrait = document.getElementById('portrait').files[0];
            const fullphoto = document.getElementById('fullphoto').files;
            const cv = document.getElementById('cv').files;

            const portraitId = await uploadFile(portrait);
            const fullphotoId = await uploadFile(fullphoto);
            const cvId = await uploadFile(cv);

            const portraitLink = `https://drive.google.com/file/d/${portraitId}/view`;
            const fullphotoLink = `https://drive.google.com/file/d/${fullphotoId}/view`;
            const cvLink = `https://drive.google.com/file/d/${cvId}/view`;

            const templateParams = {
                name: this.name.value,
                birthdate: this.birthdate.value,
                gender: this.gender.value,
                city: this.city.value,
                nationality: this.nationality.value,
                email: this.email.value,
                phone: this.phone.value,
                socials: this.socials.value,
                experience: this.experience.value,
                talents: this.talents.value,
                languages: this.languages.value,
                availability: this.availability.value,
                motivation: this.motivation.value,
                expect: this.expect.value,
                consent1: this.querySelector('input[name="consent1"]').checked ? 'Oui' : 'Non',
                consent2: this.querySelector('input[name="consent2"]').checked ? 'Oui' : 'Non',
                consent3: this.querySelector('input[name="consent3"]').checked ? 'Oui' : 'Non',
                portraitLink,
                fullphotoLink,
                cvLink
            };

            const serviceID = 'service_9gzi0o5';
            const templateID = 'template_30d5m0y';

            await emailjs.send(serviceID, templateID, templateParams);

            alert("✅ Votre formulaire a été envoyé avec succès !");
            window.location.href = "pages/merci.html";

        } catch (error) {
            console.error(error);
            alert("❌ Erreur lors de l'envoi du formulaire. Veuillez réessayer.");
        }
    });
};
