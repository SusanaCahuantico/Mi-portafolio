import { Component, input, output } from '@angular/core';
import { Project } from '../../../core/models/career.model';
import { Tilt } from '../../../shared/directives/tilt/tilt';

@Component({
  selector: 'app-project-list',
  imports: [Tilt],
  templateUrl: './project-list.html',
  styleUrl: './project-list.css',
})
export class ProjectList {
  readonly projects = input.required<Project[]>();
  readonly query = input('');
  readonly showAll = output<void>();

  protected describeImage({ isScreenshot, name }: Project): string {
    return `${isScreenshot ? 'Captura' : 'Ilustración'} de ${name}`;
  }
}
