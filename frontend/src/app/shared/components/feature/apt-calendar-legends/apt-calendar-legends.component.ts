import { Component, Input } from '@angular/core';
import { CommonModule } from '@angular/common';
import { TextBadgeComponent } from '@ui/text/text-badge/text-badge.component';
import { IconComponent } from '@ui/icon/icon.component';
import { TRANSLOCO_SCOPE, TranslocoModule } from '@jsverse/transloco';

@Component({
  selector: 'app-apt-calendar-legends',
  standalone: true,
  imports: [
    CommonModule,
    TranslocoModule,
    TextBadgeComponent,
    IconComponent
  ],
  templateUrl: './apt-calendar-legends.component.html',
  styleUrls: ['./apt-calendar-legends.component.scss'],
  providers: [{ provide: TRANSLOCO_SCOPE, useValue: "shared" }]
})
export class AptCalendarLegendsComponent {
  @Input() isHolidayView: boolean = false;
}
