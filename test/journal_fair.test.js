/* global it, expect */
import { upcomingFestival } from "game/seasons";
it.each([[.375,6.75,"spring"],[6.74,6.75,"spring"],[6.8,6.75,"spring"],[6+23/24,13.75,"summer"],[7.25,13.75,"summer"],[27.99,34.75,"spring"]])("selects the coming or ongoing fair at %s",(days,day,kind)=>{
  expect(upcomingFestival({days})).toMatchObject({day,kind});
});
