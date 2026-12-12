import { describe, expect, it, vi } from 'vitest';
import { createScribe } from '../src/scribe.ts';

const generated = {
  reflection:'A meal can open a conversation.',
  question:'Who could you sit with at Alpha?',
  prayer:'Jesus, help me welcome others. Amen.',
  quest:'Learn one new name this week.'
};
const answer = (letter:object) => Response.json({
  choices:[{finish_reason:'stop', message:{content:JSON.stringify(letter)}}]
});

describe('The Scribe',()=>{
  it('uses only the free model and shares only the selected theme, reading and next course',async()=>{
    const send=vi.fn(async (_url:unknown,_init?:RequestInit)=>answer(generated));
    const write=createScribe('test-key',send);
    const [first,second]=await Promise.all([write(1,[0]),write(1,[0,5,8])]);
    expect(first).toMatchObject({...generated,source:'openrouter',next:1,course:'Alpha'});
    expect(second).toEqual(first);
    expect(send).toHaveBeenCalledOnce();
    const [url,init]=send.mock.calls[0];
    expect(url).toBe('https://openrouter.ai/api/v1/chat/completions');
    const body=JSON.parse(String(init?.body));
    expect(body.model).toBe('nvidia/nemotron-3.5-super-vl:free');
    expect(body.provider.max_price).toEqual({prompt:0,completion:0});
    expect(JSON.parse(body.messages[1].content)).toEqual({theme:'Belonging',reading:'Romans 12:9–13',nextStep:'Alpha'});
    expect(JSON.stringify(first)).not.toContain('test-key');
    expect(await write(1,[0,1])).toMatchObject({next:2,course:'Freedom 1.0'});
    expect(send).toHaveBeenCalledTimes(2);
  });

  it('handles missing keys, invalid themes and a completed path locally',async()=>{
    const send=vi.fn();
    const write=createScribe('',send);
    expect(await write(6,[])).toBeNull();
    expect(await write(1.5,[])).toBeNull();
    expect(await write(0,[2,5,8])).toMatchObject({source:'guide',next:0});
    expect(await write(2,[0,1,2,3,4,5])).toMatchObject({source:'guide',next:-1,course:'Continue the journey'});
    expect(send).not.toHaveBeenCalled();
  });

  it('uses a labelled reflection on a rate limit or invalid output without sending repeated requests',async()=>{
    for(const response of [new Response('',{status:429}),answer({}),answer({...generated,prayer:'<script>'})]){
      const send=vi.fn(async()=>response);
      const write=createScribe('test-key',send);
      expect(await write(3,[])).toMatchObject({source:'guide',title:'Questions'});
      expect(await write(4,[])).toMatchObject({source:'guide',title:'Service'});
      expect(send).toHaveBeenCalledOnce();
    }
  });
});
