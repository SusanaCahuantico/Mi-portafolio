import { Component } from '@angular/core';
import { BehindTheScenes } from './features/behind-the-scenes/behind-the-scenes';
import { Career } from './features/career/career';
import { Hero } from './features/hero/hero';
import { Footer } from './layout/footer/footer';
import { Header } from './layout/header/header';

@Component({
  selector: 'app-root',
  imports: [BehindTheScenes, Career, Footer, Header, Hero],
  templateUrl: './app.html',
})
export class App {}
