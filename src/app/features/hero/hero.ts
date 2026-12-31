import { Component } from '@angular/core';
import { AuroraBackground } from '../../shared/components/aurora-background/aurora-background';
import { ProjectCarousel } from '../project-carousel/project-carousel';

@Component({
  selector: 'app-hero',
  imports: [AuroraBackground, ProjectCarousel],
  templateUrl: './hero.html',
  styleUrl: './hero.css',
})
export class Hero {}
