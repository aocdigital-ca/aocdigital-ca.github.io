const bikes=[
 ['Quay Runner','City','M',9,39,'#f76127'],['Voltage 04','E-bike','L',16,72,'#246c61'],['Carryall','Cargo','M',18,84,'#c15c23'],['Puddle Jumper','Kids','S',6,24,'#4b6997'],['Park Looper','City','L',9,39,'#467960'],['Arc Mini','E-bike','M',15,68,'#9a3655']
]
function seed(){
 let today=new Date();today.setMinutes(0,0,0)
 return {files:[],bag:[],rentals:[{id:'R-204',ids:[4],start:+today,hours:3,extras:[],promo:1},{id:'R-192',ids:[1],start:+today-6*86400000,hours:2,extras:['Lock'],promo:1,ended:true}]}
}
