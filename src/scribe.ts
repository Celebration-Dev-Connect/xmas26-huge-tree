// These are the only topics and pathway states a model can receive.
// The member's own words are classified in their browser and never posted.
const themes = [
  {
    title: 'Courage', scripture: 'Joshua 1:9',
    reflection: 'Joshua was asked to cross a river before he knew what waited on the other side. Courage can begin with one small choice while you still have questions.',
    question: 'What could you try this week if someone walked beside you?',
    prayer: 'God, stay close when I hesitate. Give me courage to take one small step today. Amen.',
    quest: 'Ask someone you trust to join you for one thing you have been putting off.'
  },
  {
    title: 'Belonging', scripture: 'Romans 12:9–13',
    reflection: 'Paul describes a community through ordinary gestures. A shared meal or an empty chair pulled up to a table can make room for a friendship to begin.',
    question: 'Who helped you feel welcome, and what did they do?',
    prayer: 'Jesus, help me notice an open door and make room for someone else, too. Amen.',
    quest: 'Learn one new name at your next gathering and use it when you say goodbye.'
  },
  {
    title: 'Rest', scripture: 'Matthew 11:28–30',
    reflection: 'Jesus invites weary people to come close with the weight they already carry. You can begin prayer with an honest account of what a long day has cost you.',
    question: 'Which part of your day could hold five quiet minutes?',
    prayer: 'Jesus, I bring you the things that have worn me down. Teach me to receive rest. Amen.',
    quest: 'Set aside five minutes without a screen. Read the passage slowly and sit with one phrase.'
  },
  {
    title: 'Questions', scripture: 'John 20:24–29',
    reflection: 'Thomas was away when the others first saw Jesus. When they gathered again, there was still a place for him and his questions.',
    question: 'What question would you ask if you knew someone would listen patiently?',
    prayer: 'Jesus, meet me in what I do not understand. Give me a friend who will listen. Amen.',
    quest: 'Bring one honest question to a meal with a friend or to your next group gathering.'
  },
  {
    title: 'Service', scripture: 'John 13:3–15',
    reflection: 'At supper Jesus noticed a need close at hand. A basin and a towel were enough to turn his attention into care.',
    question: 'What small job would make someone’s day easier?',
    prayer: 'Lord, open my eyes to the work that goes unnoticed. Help me serve with joy. Amen.',
    quest: 'Offer to help with setup or cleanup at one gathering this week.'
  },
  {
    title: 'Gratitude', scripture: 'Luke 17:11–19',
    reflection: 'One traveller in this story turned back to give thanks. Pausing to name a gift can change the way we remember an ordinary day.',
    question: 'Whose kindness have you been meaning to acknowledge?',
    prayer: 'God, help me see the good I pass by in a hurry. Give me words to say thank you. Amen.',
    quest: 'Write a short thank-you note and name one specific thing the person did.'
  }
];
const steps = [
  ['Next Steps', 'Introduce yourself to the Next Steps team after a service.'],
  ['Alpha', 'Take one question to an Alpha meal.'],
  ['Freedom 1.0', 'Ask a leader about the next Freedom 1.0 group.'],
  ['Freedom 2.0', 'Talk with your Freedom leader about practising what you learned.'],
  ['Co-lead a Connect Group', 'Offer to help plan a Connect Group gathering.'],
  ['Lead a Connect Group', 'Ask the Connect Groups team about preparing to lead.'],
  ['Continue the journey', 'Encourage a new traveller or revisit a favourite place on the map.']
];

type Letter = Pick<typeof themes[number], 'reflection' | 'question' | 'prayer' | 'quest'>;
const limits: Record<keyof Letter,number> = {reflection: 460, question: 180, prayer: 260, quest: 220};
const model = 'nvidia/nemotron-3.5-super-vl:free';
const fields = Object.keys(limits) as (keyof Letter)[];
const properties = Object.fromEntries(fields.map(field=>[field,{type:'string'}]));

async function write(key:string, topic:number, stage:number, request:typeof fetch):Promise<Letter>{
  const {title,scripture}=themes[topic];
  const response=await request('https://openrouter.ai/api/v1/chat/completions',{
    method:'POST',redirect:'error',signal:AbortSignal.timeout(18000),
    headers:{'Content-Type':'application/json',Authorization:'Bearer '+key,'X-Title':'Celebration - The Scribe'},
    body:JSON.stringify({
      model, max_tokens:650, reasoning:{enabled:false}, provider:{max_price:{prompt:0,completion:0}},
      messages:[
        {role:'system',content:'Write a gentle Christian devotional for an adult at Celebration Church, Edmonton. In the reflection relate one concrete image from the supplied reading to the theme and next step in two sentences under 60 words. Include one open reflection question, a brief first-person prayer ending in Amen, and a specific, optional, practical quest for this week. Use natural plain text. Do not quote Scripture, add references or links, claim divine authority, assume personal experiences, or give clinical advice. Return only a JSON object with reflection, question, prayer and quest strings.'},
        {role:'user',content:JSON.stringify({theme:title,reading:scripture,nextStep:steps[stage][0]})}
      ],
      response_format:{type:'json_schema',json_schema:{name:'devotional',strict:true,schema:{
        type:'object',properties,required:fields,additionalProperties:false
      }}}
    })
  });
  if(!response.ok)throw Error('Scribe unavailable');
  const payload=await response.json();
  const choice=payload.choices?.[0];
  if(choice?.finish_reason!=='stop'||typeof choice.message?.content!=='string')throw Error('No letter');
  const data=JSON.parse(choice.message.content);
  for(const field of fields){
    if(typeof data?.[field]!=='string'||!data[field].trim()||data[field].length>limits[field]||/https?:|[<>]/i.test(data[field]))throw Error('Invalid letter');
  }
  return {reflection:data.reflection,question:data.question,prayer:data.prayer,quest:data.quest};
}

export function createScribe(key=process.env.APP_OPENROUTER_API_KEY,request:typeof fetch=fetch){
  // At most 6 themes × 7 stages per process. Reuse in-flight work, too.
  const cache=new Map<string,Promise<Letter>>();
  let attempts=0, retryAt=0;
  return async (topic:number, earned:number[])=>{
    if(!Number.isInteger(topic)||topic<0||topic>=themes.length)return null;
    const next=steps.slice(0,-1).findIndex((_,i)=>!earned.includes(i));
    const stage=next<0?steps.length-1:next;
    const [course,action]=steps[stage];
    const local={...themes[topic],next,course,action,source:'guide'};
    if(!key)return local;
    const id=topic+'-'+stage;
    let pending=cache.get(id);
    if(!pending){
      if(attempts>=50||Date.now()<retryAt)return local;
      attempts++;
      pending=write(key,topic,stage,request);
      cache.set(id,pending);
    }
    try{return {...local,...await pending,source:'openrouter'}}
    catch{
      cache.delete(id);
      retryAt=Date.now()+60000;
      return local;
    }
  };
}
