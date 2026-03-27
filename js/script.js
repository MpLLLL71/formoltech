console.log("SCRIPT FORMOLTECH OK");

/**************************************/
/* FORMOLTECH — MICRO ANIMATIONS JS  */
/**************************************/

/* ===== REVEAL AU SCROLL ===== */

const reveals = document.querySelectorAll(
  "section, .card, .table-wrapper, .map-wrapper"
);

const revealObserver = new IntersectionObserver(entries => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      entry.target.classList.add("visible");
      revealObserver.unobserve(entry.target);
    }
  });
}, {
  threshold: 0.15
});

reveals.forEach(el => {
  el.classList.add("reveal");
  revealObserver.observe(el);
});


/* ===== HERO INTRO ===== */

window.addEventListener("load", () => {
  document.querySelector(".hero-badge")?.classList.add("visible");
  document.querySelector(".hero-subtitle")?.classList.add("visible");
});


/* ===== CTA BREATHING ===== */

const cta = document.querySelector(".btn-primary");

if (cta) {
  setTimeout(() => {
    cta.classList.add("cta-breath");
  }, 5000);
}


/* ===== CARD PARALLAX HOVER ===== */

const cards = document.querySelectorAll(".card:not(.calc-wrapper)");

cards.forEach(card => {
  card.addEventListener("mousemove", e => {

    const rect = card.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;

    const midX = rect.width / 2;
    const midY = rect.height / 2;

    const rotX = ((y - midY) / midY) * 3;
    const rotY = ((x - midX) / midX) * -3;

    card.style.transform =
      `translateY(-3px) rotateX(${rotX}deg) rotateY(${rotY}deg)`;
  });

  card.addEventListener("mouseleave", () => {
    card.style.transform = "translateY(0)";
  });
});


/* ========== CALCULATEUR INTERVENTION AVANCÉ ========== */

const TARIF_KM = 0.40;
const TVA = 1.21;

const serviceSelect  = document.getElementById("service");
const distanceField  = document.getElementById("distance");
const resultBox      = document.getElementById("result");
const calcBtn        = document.getElementById("calc-btn");

const installBox     = document.getElementById("install-options");
const componentSelect= document.getElementById("component-type");
const reinstallBox   = document.getElementById("reinstall");


/* ----- STATE MANAGEMENT ----- */

function updateUI(){

  const selectedOption =
    serviceSelect.options[serviceSelect.selectedIndex];

  const type = selectedOption.dataset.type;

  // Cas site web → Pas de déplacement
  if(type === "digital"){
    distanceField.value = "0";
    distanceField.disabled = true;
  }
  else{
    distanceField.disabled = false;
  }

  // Cas installation composant → afficher options
  if(type === "install"){
    installBox.style.display = "block";
  }
  else{
    installBox.style.display = "none";
    reinstallBox.checked = false;
  }

}

serviceSelect.addEventListener("change", updateUI);
updateUI();

/* ----- GESTION OPTION REINSTALLATION ----- */

function updateReinstallUI(){

  const selectedText =
    componentSelect.selectedOptions[0].text;

  // Montrer la checkbox seulement pour SSD / HDD
  if(selectedText.includes("SSD")){
    reinstallBox.parentElement.style.display = "block";
  }
  else{
    reinstallBox.checked = false;
    reinstallBox.parentElement.style.display = "none";
  }

}


componentSelect.addEventListener("change", updateReinstallUI);
updateReinstallUI();



/* ----- CALCUL ----- */

calcBtn.addEventListener("click", () => {

  let basePrice = 0;
  let distance  = parseFloat(distanceField.value) || 0;

  const selectedOption =
    serviceSelect.options[serviceSelect.selectedIndex];

  const type = selectedOption.dataset.type;

  let details = [];

  // Installation composant → détails supplémentaires
// Installation composant → détails supplémentaires
  if (type === "install") {

    // libellé complet de l’option sélectionnée (ex : "SSD / HDD — 30€")
    let compLabel = componentSelect.selectedOptions[0].text;

    // prix du composant (value = 30, 20, 40, …)
    const compPrice = parseFloat(componentSelect.value) || 0;

    // on nettoie le libellé pour enlever le prix déjà affiché dans le texte
    compLabel = compLabel.replace(/—.*€/, "").trim();

    // le prix de base de la prestation = le prix du composant
    basePrice = compPrice;

    // ligne de détail lisible
    details.push(`Composant : ${compLabel} — ${compPrice.toFixed(2)} €`);

    // supplément réinstallation uniquement si SSD/HDD + case cochée
    if (
      componentSelect.selectedOptions[0].text.includes("SSD") &&
      reinstallBox.checked
    ) {
      basePrice += 50;
      details.push("Réinstallation système (+50 €)");
    }

  } else {
    // pour tous les autres types de service : prix normal du select
    basePrice = parseFloat(serviceSelect.value) || 0;
  }

  // Calcul déplacement
  let kmCost = (type === "digital")
    ? 0
    : distance * TARIF_KM;

  // Total
  let subtotal = basePrice + kmCost;
  let tva      = subtotal * (TVA - 1);
  let totalTTC = subtotal * TVA;


  /* ----- AFFICHAGE ----- */

  resultBox.innerHTML = `
    <hr>

    <p>Prestation : ${basePrice.toFixed(2)} €</p>

    ${ details.length
        ? `<p>${details.join("<br>")}</p>`
        : `` }

    <p>Déplacement : ${kmCost.toFixed(2)} €</p>
    <p>TVA (21 %) : ${tva.toFixed(2)} €</p>

    <p style="font-size:1.1rem;">
      <strong>Total estimé :
        <span style="color:var(--accent);">
          ${totalTTC.toFixed(2)} €
        </span>
      </strong>
    </p>
  `;
});

function loadLogoBase64(callback){
  const img = new Image();
  img.crossOrigin = "anonymous";
  img.src = "images/logo-formoltech.jpg";

  img.onload = () => {
    const canvas = document.createElement("canvas");
    canvas.width = img.width;
    canvas.height = img.height;

    const ctx = canvas.getContext("2d");
    ctx.drawImage(img, 0, 0);

    const dataURL = canvas.toDataURL("image/jpeg");
    callback(dataURL);
  };

  img.onerror = () => {
    console.warn("⚠️ Logo non chargé – PDF généré sans logo");
    callback(null);
  };
}


/* ========== GENERATEUR DE DEVIS PDF (SECURISE) ========== */

const devisBtn = document.getElementById("devis-btn");
const devisForm = document.getElementById("devis-form");

const nameInput = document.getElementById("client-name");
const emailInput = document.getElementById("client-email");
const addressInput = document.getElementById("client-address");

const downloadBtn = document.getElementById("download-pdf");


// Sécurisation éléments
if (devisBtn && devisForm) {
  devisBtn.addEventListener("click", () => {
    devisForm.style.display = "block";
    devisBtn.style.display = "none";
  });
}

if (downloadBtn && nameInput && emailInput && addressInput) {

  downloadBtn.addEventListener("click", () => {

    if (!nameInput.value || !emailInput.value || !addressInput.value) {
      alert("Veuillez compléter toutes les informations client.");
      return;
    }

    const { jsPDF } = window.jspdf;
    const doc = new jsPDF();

    const serviceText =
      serviceSelect.options[serviceSelect.selectedIndex].text;

    const distance = parseFloat(distanceField.value || 0);
    const kmCost = distance * TARIF_KM;

    const servicePrice = parseFloat(serviceSelect.value);
    const subtotal = servicePrice + kmCost;
    const tva = subtotal * (TVA - 1);
    const total = subtotal * TVA;

    // ----- LOGO -----
    loadLogoBase64((logoData) => {

  doc.setFillColor(10,25,50);
  doc.rect(0,0,210,38,"F");

  if(logoData){
    doc.addImage(logoData, "JPEG", 14,8,28,18);
  }

  doc.setTextColor(255);
  doc.setFontSize(18);
  doc.text("DEVIS FORMOLTECH",60,20);
  doc.setFontSize(10);
  doc.text("Dépannage informatique à domicile — Charleroi",60,26);

  // CLIENT
  doc.setTextColor(0);
  doc.setFontSize(12);
  doc.text("CLIENT",14,55);
  doc.setFontSize(10);
  doc.text(`Nom : ${nameInput.value}`,14,63);
  doc.text(`Email : ${emailInput.value}`,14,70);
  doc.text(`Adresse : ${addressInput.value}`,14,77);

  // PRESTATION
  doc.setFontSize(12);
  doc.text("PRESTATION",14,95);
  doc.setFontSize(10);
  doc.text(`Service : ${serviceText}`,14,103);
  doc.text(`Distance : ${distance} km`,14,110);
  doc.text(`Prix prestation : ${servicePrice.toFixed(2)} €`,14,122);
  doc.text(`Déplacement : ${kmCost.toFixed(2)} €`,14,129);
  doc.text(`TVA 21 % : ${tva.toFixed(2)} €`,14,136);

  // TOTAL
  doc.setFillColor(37,99,235);
  doc.rect(10,147,190,12,"F");
  doc.setTextColor(255);
  doc.setFontSize(16);
  doc.text(`TOTAL TTC : ${total.toFixed(2)} €`,105,156,{align:"center"});

  // FOOTER
  doc.setFontSize(9);
  doc.setTextColor(85);
  doc.text("FormolTech — 0486 82 64 81 — formoltech@hotmail.be",105,176,{align:"center"});
  doc.text("Devis estimatif — valable 15 jours — sous réserve de validation.",105,184,{align:"center"});

  doc.save(`Devis_FormolTech_${nameInput.value.replace(" ","_")}.pdf`);
	});
  });
}
