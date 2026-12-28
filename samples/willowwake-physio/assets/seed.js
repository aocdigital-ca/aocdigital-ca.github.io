const staff=[['Mira Fenwick','Return to running','#cb7450'],['Jonah Bellwyn','Mobility & balance','#13687b'],['Priya Alder','Sports recovery','#627152']]
const services=[['Initial assessment',60,145,'In clinic','A movement assessment and a plan for your first few weeks.'],['Follow-up',30,85,'In clinic','Review your exercises and adjust your plan.'],['Sports massage',45,110,'Massage','Focused work for tired muscles after training.'],['Virtual session',30,75,'Online','Talk through your progress from home.']]
function seed(){
 const soon=new Date();soon.setHours(soon.getHours()+1,0,0,0);if(soon.getHours()<8)soon.setHours(8);else if(soon.getHours()>17){soon.setDate(soon.getDate()+1);soon.setHours(8)}
 return {files:[],visits:[{id:'a',service:1,who:1,date:day(0,soon),time:soon.toTimeString().slice(0,5),name:'Rowan Elm'},{id:'b',service:0,who:0,date:day(6),time:'11:00',name:'Rowan Elm'},{id:'c',service:2,who:2,date:day(-15),time:'13:00',name:'Rowan Elm'}]}
}
