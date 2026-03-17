const canvas = document.getElementById("canvasJoc");
const ctx = canvas.getContext("2d");
canvas.width = 800;
canvas.height = 450;

let scor = 0;
let vieti = 3;
let punctePentruViataNoua = 100; 
let jocActiv = true;

let nava = {
    x: canvas.width / 2,
    y: canvas.height / 2,
    r: 15,
    unghi: -Math.PI / 2, // Nava pleaca orientata in sus
    viteza: 4
};

let rachete = []; 
let asteroizi = [];

const taste = {
    up: false, down: false, left: false, right: false,
    z: false, c: false
};

// Logica dinamica asteriozi

function determinaCuloare(v) {
    if (v >= 4) return "#ff3333"; // Rosu(dificil de invins)
    if (v === 3) return "#ff9933"; // Portocaliu(intermediar 1 de invins)
    if (v === 2) return "#ffff33"; // Galben(intermediar 2 de invins)
    return "#33ff33";             // Verde(usor de invins)
}

function calculeazaRaza(v) {
    // Dimensiunea scade direct proportional cu viata
    return 12 + v * 10; 
}

function adaugaAsteroid() {
    let viataRand = Math.floor(Math.random() * 4) + 1;
    asteroizi.push({
        x: Math.random() * canvas.width,
        y: Math.random() * canvas.height,
        // Calculam directiile de miscare aleatoriu
        vX: (Math.random() - 0.5) * 3,
        vY: (Math.random() - 0.5) * 3,
        viata: viataRand,
        r: calculeazaRaza(viataRand) // Raza initiala
    });
}

for (let i = 0; i < 5; i++) adaugaAsteroid();

// Controale joc

function seteazaControl(id, actiune) {
    const el = document.getElementById(id);
    const start = (e) => { e.preventDefault(); taste[actiune] = true; };
    const stop = (e) => { e.preventDefault(); taste[actiune] = false; };
    el.addEventListener("touchstart", start);
    el.addEventListener("touchend", stop);
    el.addEventListener("mousedown", start);
    el.addEventListener("mouseup", stop);
}

seteazaControl("btn-sus", "up");
seteazaControl("btn-jos", "down");
seteazaControl("btn-stanga", "left");
seteazaControl("btn-dreapta", "right");
seteazaControl("btn-z", "z");
seteazaControl("btn-c", "c");
document.getElementById("btn-x").onclick = trageRacheta;

window.addEventListener("keydown", (e) => {
    if (e.code === "ArrowUp") taste.up = true;
    if (e.code === "ArrowDown") taste.down = true;
    if (e.code === "ArrowLeft") taste.left = true;
    if (e.code === "ArrowRight") taste.right = true;
    if (e.code === "KeyZ") taste.z = true;
    if (e.code === "KeyC") taste.c = true;
    if (e.code === "KeyX") trageRacheta();
});

window.addEventListener("keyup", (e) => {
    if (e.code === "ArrowUp") taste.up = false;
    if (e.code === "ArrowDown") taste.down = false;
    if (e.code === "ArrowLeft") taste.left = false;
    if (e.code === "ArrowRight") taste.right = false;
    if (e.code === "KeyZ") taste.z = false;
    if (e.code === "KeyC") taste.c = false;
});

// Logica rachete

function trageRacheta() {
    // Maxim 3 rachete simultan
    if (rachete.length < 3 && jocActiv) {
        rachete.push({
            // Calculam punctul de plecare al rachetei din varful navei cu functii trigonometrice
            x: nava.x + Math.cos(nava.unghi) * nava.r,
            y: nava.y + Math.sin(nava.unghi) * nava.r,
            // Viteza rachetei pe axe se bazeaza pe unghiul navei
            vX: Math.cos(nava.unghi) * 7,
            vY: Math.sin(nava.unghi) * 7
        });
    }
}

// Logica de update si desenare

function update() {
    if (!jocActiv) return;

    if (taste.up) nava.y -= nava.viteza;
    if (taste.down) nava.y += nava.viteza;
    if (taste.left) nava.x -= nava.viteza;
    if (taste.right) nava.x += nava.viteza;
    if (taste.z) nava.unghi -= 0.07;
    if (taste.c) nava.unghi += 0.07;

    // Efect de screen wrapping - iese stanga, apare dreapta si invers
    if (nava.x < 0) nava.x = canvas.width;
    if (nava.x > canvas.width) nava.x = 0;
    if (nava.y < 0) nava.y = canvas.height;
    if (nava.y > canvas.height) nava.y = 0;

    for (let i = rachete.length - 1; i >= 0; i--) {
        rachete[i].x += rachete[i].vX;
        rachete[i].y += rachete[i].vY;
        // Stergem rachetele care ies din ecran
        if (rachete[i].x < 0 || rachete[i].x > canvas.width || rachete[i].y < 0 || rachete[i].y > canvas.height) {
            rachete.splice(i, 1);
        }
    }

    for (let i = 0; i < asteroizi.length; i++) {
        let a = asteroizi[i];
        a.x += a.vX; a.y += a.vY;

        if (a.x < -a.r) a.x = canvas.width + a.r;
        if (a.x > canvas.width + a.r) a.x = -a.r;
        if (a.y < -a.r) a.y = canvas.height + a.r;
        if (a.y > canvas.height + a.r) a.y = -a.r;

        // Verificam coliziune intre asteroizi, daca distanta dintre centre < suma razelor
        for (let j = i + 1; j < asteroizi.length; j++) {
            let a2 = asteroizi[j];
            let d = Math.sqrt((a.x - a2.x)**2 + (a.y - a2.y)**2);
            if (d < a.r + a2.r) {
                // Inversam vitezele ca sa para ca se resping
                let tx = a.vX; a.vX = a2.vX; a2.vX = tx;
                let ty = a.vY; a.vY = a2.vY; a2.vY = ty;
            }
        }

        // Verificam coliziune nava-asteroid 
        let distNava = Math.sqrt((nava.x - a.x)**2 + (nava.y - a.y)**2);
        if (distNava < nava.r + a.r) {
            vieti--;
            document.getElementById("vieti").innerText = vieti;
            if (vieti <= 0) sfarsitJoc();
            else { nava.x = canvas.width/2; nava.y = canvas.height/2; }
        }

        // Verificam coliziune racheta-asteroid
        for (let k = rachete.length - 1; k >= 0; k--) {
            let r = rachete[k];
            let distR = Math.sqrt((r.x - a.x)**2 + (r.y - a.y)**2);
            if (distR < a.r) {
                a.viata--; // Scade viata
                rachete.splice(k, 1);
                
                if (a.viata <= 0) {
                    scor += 20;
                    document.getElementById("scor").innerText = scor;
                    // Adaugam viata noua la fiecare 100 de puncte
                    if (scor % punctePentruViataNoua === 0) {
                        vieti++;
                        document.getElementById("vieti").innerText = vieti;
                    }
                    asteroizi.splice(i, 1);
                    adaugaAsteroid();
                } else {
                    // Actualizare dimensiune si culoare asteroid daca mai are viata
                    a.r = calculeazaRaza(a.viata); 
                }
            }
        }
    }

    deseneaza();
    requestAnimationFrame(update);
}

function deseneaza() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    // Desenam nava
    ctx.save();
    ctx.translate(nava.x, nava.y);
    ctx.rotate(nava.unghi);
    ctx.fillStyle = "white";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(nava.r, 0); // Varful navei
    ctx.lineTo(-nava.r, -nava.r/1.5);
    ctx.lineTo(-nava.r, nava.r/1.5);
    ctx.closePath();
    ctx.fill();
    ctx.restore();

    // Desenam punctele galbene (rachetele)
    ctx.fillStyle = "yellow";
    rachete.forEach(r => {
        ctx.beginPath(); ctx.arc(r.x, r.y, 3, 0, Math.PI*2); ctx.fill();
    });

    asteroizi.forEach(a => {
        ctx.fillStyle = determinaCuloare(a.viata); // Culoarea se schimba conform vietii
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(a.x, a.y, a.r, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = "black";
        ctx.font = "bold " + (10 + a.viata * 2) + "px Arial";
        ctx.fillText(a.viata, a.x - 4, a.y + 5);
    });
}

// Logica top scoruri si final de joc

function sfarsitJoc() {
    jocActiv = false;
    let nume = prompt("Game Over! Scor: " + scor + "\nIntrodu numele tau:");
    if (!nume) nume = "Anonim";
    // Salvam date local in browser ca sa nu le pierdem la refresh
    let top = JSON.parse(localStorage.getItem("top5_asteroids")) || []; // preluare top din localStorage
    top.push({nume: nume, puncte: scor});
    // Sortam descrescator si pastram doar top 5
    top.sort((a, b) => b.puncte - a.puncte);
    top = top.slice(0, 5);
    localStorage.setItem("top5_asteroids", JSON.stringify(top));
    location.reload();
}

function incarcaTop() {
    let top = JSON.parse(localStorage.getItem("top5_asteroids")) || [];
    // Formatam lista pentru afisare in HTML
    document.getElementById("lista-top").innerText = top.map(s => `${s.nume}(${s.puncte})`).join(" | ");
}

incarcaTop();
update();