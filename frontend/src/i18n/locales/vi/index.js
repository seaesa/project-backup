import common from "./common";
import header from "./header";
import auth from "./auth";
import movies from "./movies";
import booking from "./booking";
import cinemas from "./cinemas";
import membership from "./membership";
import news from "./news";
import discounts from "./discounts";
import admin from "./admin";
import staff from "./staff";
import chat from "./chat";
import profile from "./profile";
import statistics from "./statistics";
import payment from "./payment";
import footer from "./footer";
import language from "./language";
import home from "./home";
import manager from "./manager";

export default {
  translation: {
    ...common,
    ...header,
    ...auth,
    ...movies,
    ...booking,
    ...cinemas,
    ...membership,
    ...news,
    ...discounts,
    ...admin,
    ...staff,
    ...chat,
    ...profile,
    ...statistics,
    ...payment,
    ...footer,
    ...language,
    ...home,
    ...manager,
  },
};
