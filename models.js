// Les modèles du site. Pour en ajouter un, copie une ligne entre { et }, puis change les valeurs.
// id: adresse de la fiche, unique, à ne plus changer une fois publiée
// n: nom, k: autres noms, d: créateur, l: niveau (Beginner, Intermediate, Complex), h: temps,
// c: nombre de feuilles (seulement si plus d'une), p: papier, s: taille de départ, f: taille finale,
// cp: crease pattern (avec l'accord de l'auteur), a: instructions (Free and legal, Book, To check), u: lien officiel, img: photo principale (ex. "photos/grue.jpg"), th: vignette recadrée en 4:3 (facultatif), more: autres photos, t: conseil
// bg: couleur de fond de la photo (ex. "#fff"), ph: qui a plié et photographié
const models=[
 {id:"whale-skeleton",k:"baleine",n:"Whale Skeleton",d:"MIKO",l:"Complex",h:"8 h",p:"Wenzhou",s:"50 cm",a:"Free and legal",u:"https://www.youtube.com/watch?v=AiZ3sUDNrgk&t=15s",cp:"diagrams/whale-skeleton-cp.svg",img:"photos/whale-skeleton-1.jpg",more:["photos/whale-skeleton-2.jpg","photos/whale-skeleton-3.jpg","photos/whale-skeleton-4.jpg","photos/whale-skeleton-5.jpg","photos/whale-skeleton-6.jpg","photos/whale-skeleton-7.jpg","photos/whale-skeleton-8.jpg"],t:"Round off every part so it looks more like a skeleton, and add small extra folds on the tail to create vertebrae."},
 {id:"scorpion-mk",k:"",n:"Scorpion",d:"MK",l:"",p:"",s:"",a:"To check",img:"photos/scorpion-mk.jpg",th:"photos/scorpion-mk-th.jpg",bg:"#fff",ph:"MIKO",t:""},
 {id:"koi-robert-j-lang",k:"carpe poisson",n:"Koi",d:"Robert J. Lang",l:"",p:"",s:"",a:"To check",img:"photos/koi.jpg",th:"photos/koi-th.jpg",more:["photos/koi-2.jpg"],bg:"#fff",ph:"MIKO",t:""},
 {id:"cobra-pham-dieu-huy",k:"serpent",n:"Cobra",d:"Pham Dieu Huy",l:"",p:"Kraft",s:"100 × 4 cm",a:"To check",img:"photos/cobra.jpg",th:"photos/cobra-th.jpg",bg:"#fff",ph:"MIKO",t:""},
 {id:"crane-orizuru",k:"tsuru grue",n:"Crane (orizuru)",d:"Traditional",l:"Beginner",p:"Kami",s:"15 cm",a:"Free and legal",t:"Crease the bird base firmly before opening it."},
 {id:"masu-box",k:"boite",n:"Masu box",d:"Traditional",l:"Beginner",p:"Slightly thick paper",s:"20 cm",a:"Free and legal",t:"Precise first folds decide the final shape."},
 {id:"jumping-frog",k:"grenouille",n:"Jumping frog",d:"Traditional",l:"Beginner",p:"Thin card",s:"Card-sized rectangle",a:"Free and legal",t:"Stiffer paper jumps better."}
];
