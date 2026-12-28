function seed(){
const clients=['Birchloop Press','Saltglass Studio','Orbit Finch','Alderfox Books','Woven Atlas','Nookfield Design'].map((name,i)=>({id:String(i),name,email:'accounts'+i+'@example.com',address:(12+i)+' Fablequay Lane',province:'ON'}))
const profile={name:'Tidepaper Studio',email:'studio@example.com',address:'12 Elmglass Mews, Toronto ON',logo:''}
const invoices=[['Sent',-2,1850],['Paid',-4,2400],['Draft',-7,720],['Sent',-43,3100],['Void',-46,430],['Paid',-50,1550],['Paid',-81,2110],['Paid',-108,1340],['Paid',-135,2010],['Paid',-160,1220]].map(([status,d,price],i)=>({id:'INV-'+(1042-i),client:clients[i%6],issue:day(d),due:day(d+30),status,paid:status==='Paid'?day(i===1?0:d+3):'',lines:[{desc:['Editorial design','Brand guidelines','Layout revision','Art direction'][i%4],qty:1,price:price*100}],discount:0}))
return {clients,profile,invoices,next:1043}
}
