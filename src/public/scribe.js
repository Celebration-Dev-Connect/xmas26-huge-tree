// Small, on-device multinomial Naive Bayes classifier. Only the confirmed topic
// number ever leaves this page. Unknown words provide no evidence for a choice.
const scribeTopics = (() => {
  const names = ['Courage','Belonging','Rest','Questions','Service','Gratitude'];
  const examples = [
    ['I am scared of a new beginning', 'I need courage to take the next step', 'Feeling nervous, anxious and afraid to try', 'I worry about making a change', 'fear uncertainty difficult challenge brave confidence bold trust worried starting'],
    ['I feel lonely and want friends', 'I am new here and would like to meet people', 'I want to find a group and belong', 'I feel isolated alone left out', 'community family welcome connect connection friendship belonging relationships fit'],
    ['I am exhausted and need rest', 'My schedule is too busy and I cannot sleep', 'I feel tired overwhelmed stressed and burnt out', 'I need a break and some quiet time', 'burnout weary heavy drained pressure peace calm slow down breathe restless'],
    ['I have questions about Jesus', 'I doubt what I believe about God', 'I want to learn about the Bible and faith', 'I do not understand this passage', 'wonder curious explore wondering answers doubts unsure curiosity confused searching'],
    ['I want to volunteer on a team', 'How can I help my neighbour', 'I want to serve other people', 'I can offer my time and gifts', 'service serving helping contribute volunteer kindness support give leadership useful'],
    ['I am grateful for my family', 'I want to say thank you', 'I feel blessed and full of joy', 'I want to celebrate good news', 'appreciate appreciation thanks blessings thankful gratitude praise happy rejoice kindness']
  ];
  const ignored=new Set('i am a an the to of is and in on it have be for this here how do my me want need feel like can about some what not are would so too'.split(' '));
  const words=text=>(text.toLowerCase().match(/[a-z]+/g)||[]).filter(w=>!ignored.has(w));
  const vocabulary=new Set();
  const model=examples.map(samples=>{
    const tokens=words(samples.join(' ')),counts=new Map();
    for(const token of tokens){
      vocabulary.add(token);
      counts.set(token,(counts.get(token)||0)+1);
    }
    return {counts,total:tokens.length};
  });
  function suggest(text){
    const known=words(text).filter(word=>vocabulary.has(word));
    if(!known.length)return -1;
    const scores=model.map(({counts,total})=>known.reduce((score,word)=>
      score+Math.log(((counts.get(word)||0)+1)/(total+vocabulary.size)),0));
    const best=Math.max(...scores);
    return scores.filter(score=>best-score<0.1).length===1?scores.indexOf(best):-1;
  }
  return {names,suggest};
})();
