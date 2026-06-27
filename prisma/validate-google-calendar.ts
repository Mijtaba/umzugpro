import { createGoogleCalendarEvent } from "../lib/google-calendar";
const event=createGoogleCalendarEvent({companyName:"UmzugPro Demo GmbH",offerNo:"ANG-2026-0001",customerName:"Max Mustermann",movingDate:"2026-07-18T00:00:00.000Z",startTime:"08:00",loadingAddress:"Berlin",unloadingAddress:"Potsdam",volumeM3:25});
if(!event||!event.url.startsWith("https://calendar.google.com/calendar/render?")||!event.url.includes("ctz=Europe%2FBerlin")||event.start!=="20260718T080000"||event.end!=="20260718T120000")throw new Error("Google-Calendar-Link ist ungültig.");
console.log("Google-Calendar-Link validiert.");
