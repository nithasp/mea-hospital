import { CommonModule } from '@angular/common';
import { Component, ViewChild } from '@angular/core';
import { TRANSLOCO_SCOPE, TranslocoModule } from '@jsverse/transloco';
import { HistoryLogList } from '@shared/components/feature/history-log/history-log.component';
import { AccordionModule } from '@ui/accordion/accordion.module';
import { BlockEmptyComponent } from '@ui/blocks/block-empty/block-empty.component';
import { ButtonComponent } from '@ui/button/button.component';
import { DrawerComponent } from '@ui/drawer/drawer.component';
import { IconComponent } from '@ui/icon/icon.component';
import { LoaderContentComponent } from '@ui/loaders/loader-content/loader-content.component';

@Component({
  selector: 'app-appointment-history-log',
  templateUrl: './appointment-history-log.component.html',
  standalone: true,
  imports: [
    CommonModule,
    DrawerComponent,
    BlockEmptyComponent,
    AccordionModule,
    ButtonComponent,
    IconComponent,
    LoaderContentComponent,
    TranslocoModule,
  ],
  styleUrl: './appointment-history-log.component.scss',
  providers: [{ provide: TRANSLOCO_SCOPE, useValue: "appointmentManagement" }],
})
export class AppointmentHistoryLogComponent {

  historyLogList: Array<HistoryLogList> = [];
  isLoading: boolean = false;

	@ViewChild("appointmentHistoryLog") appointmentHistoryLog: DrawerComponent;

  toggleDrawer() {
    this.appointmentHistoryLog.toggle();
  }
}
