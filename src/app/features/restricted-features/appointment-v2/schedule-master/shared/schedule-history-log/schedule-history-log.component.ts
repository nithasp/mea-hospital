import { Component, OnInit, ViewChild } from '@angular/core';
import { CommonModule } from '@angular/common';
import { DrawerComponent } from '@ui/drawer/drawer.component';
import { AccordionModule } from '@ui/accordion/accordion.module';
import { ButtonComponent } from '@ui/button/button.component';
import { IconComponent } from '@ui/icon/icon.component';
import { TRANSLOCO_SCOPE, TranslocoModule, TranslocoService } from '@jsverse/transloco';
import { BlockEmptyComponent } from '@ui/blocks/block-empty/block-empty.component';
import { ScheduleHistoryLogViewModel } from '@shared/models/view/schedule-appointment.view';
import { FormatDateTimePipe } from '@shared/pipes/format-date-time.pipe';
import { DATETIME_DISPLAY_FORMAT } from '@shared/constants/date-time';
import { TranslateDataPipe } from '@shared/pipes/translate-data.pipe';
import { IsEmptyPipe } from '@shared/pipes/is-empty.pipe';
import { LoaderContentComponent } from '@ui/loaders/loader-content/loader-content.component';

@Component({
  selector: 'app-schedule-history-log',
  standalone: true,
	imports: [
		CommonModule,
		DrawerComponent,
		AccordionModule,
		TranslocoModule,
		ButtonComponent,
		IconComponent,
		BlockEmptyComponent,
		LoaderContentComponent,
		FormatDateTimePipe,
		TranslateDataPipe,
		IsEmptyPipe
	],
  templateUrl: './schedule-history-log.component.html',
  styleUrls: ['./schedule-history-log.component.scss'],
  providers: [{ provide: TRANSLOCO_SCOPE, useValue: "corporateManagement" }],
})
export class ScheduleHistoryLogComponent implements OnInit {
	@ViewChild("schedulegHistoryLog") scheduleHistoryLog: DrawerComponent;

	public DATETIME_DISPLAY_FORMAT = DATETIME_DISPLAY_FORMAT;
	public isLoading: boolean = false;

  constructor(
    private translocoService: TranslocoService
  ){

  }
  ngOnInit(): void {
  }

  historyLogList: Array<ScheduleHistoryLogViewModel> = [];

  toggleDrawer(){
    this.scheduleHistoryLog.toggle();
  }
}
