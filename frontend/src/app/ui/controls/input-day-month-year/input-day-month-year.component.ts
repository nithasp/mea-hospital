import {
	AfterViewInit,
	ChangeDetectorRef,
	Component,
	EventEmitter,
	Inject,
	Input,
	OnChanges,
	Output,
	QueryList,
	SimpleChanges,
	TemplateRef,
	ViewChild,
	ViewChildren,
	forwardRef,
	inject
} from "@angular/core";
import { CommonModule } from "@angular/common";
import { TRANSLOCO_SCOPE, TranslocoModule, TranslocoService } from "@jsverse/transloco";
import { MatInputModule } from "@angular/material/input";
import { MatCalendar, MatCalendarView, MatDatepickerModule } from "@angular/material/datepicker";
import { ReactiveFormsModule } from "@angular/forms";
import { IconComponent } from "@ui/icon/icon.component";
import { ButtonComponent } from "@ui/button/button.component";
import { BaseControlComponent } from "@ui/shared-resources/components/base-control.component";
import { BlockInfoComponent } from "@ui/blocks/block-info/block-info.component";
import { TabComponent } from "@ui/tabs/tab/tab.component";
import { ITab } from "@ui/tabs/tab/tab.interfaces";
import { TAB_LOAD_DELAY } from "@shared/constants/utility";
import { PopoverModule } from "@ui/popover/popover.module";
import { convertDateTimeToBuddhistFormat, formatLocalDateTime } from "@shared/functions/date.functions";
import { TranslationLanguageEnum } from "@shared/enums/translation-language.enum";
import { LocaleService } from "@shared/services/global-services/base/locale.service";
import { DateAdapter } from "@angular/material/core";
import { Observable, takeUntil } from "rxjs";
import { Moment } from "moment";

type calendarView = "day" | "month" | "year";

@Component({
	selector: "app-input-day-month-year",
	standalone: true,
	imports: [
		CommonModule,
		TranslocoModule,
		MatInputModule,
		MatDatepickerModule,
		ReactiveFormsModule,
		ButtonComponent,
		IconComponent,
		BlockInfoComponent,
		TabComponent,
		PopoverModule
	],
	templateUrl: "./input-day-month-year.component.html",
	styleUrls: ["./input-day-month-year.component.scss"],
	providers: [{ provide: TRANSLOCO_SCOPE, useValue: "ui" }]
})
export class InputDayMonthYearComponent extends BaseControlComponent implements AfterViewInit, OnChanges {
	@ViewChild("calendarDayTemplate") calendarDayTemplate: TemplateRef<any>;
	@ViewChild("calendarMonthTemplate") calendarMonthTemplate: TemplateRef<any>;
	@ViewChild("calendarYearTemplate") calendarYearTemplate: TemplateRef<any>;
	@ViewChildren(MatCalendar) matCalendars?: QueryList<MatCalendar<any>>;

	@Input() readonly = true;
	@Input() isLabel = true;
	@Input() isClearHidden = false;
	@Input() selectedDate: Date | null;
	@Input() viewMode?: calendarView = "month";
	@Input() dateFormat: string = "DD-MM-YYYY";
	@Input() monthFormat: string = "MMMM YYYY";
	@Input() yearFormat: string = "YYYY";
	@Input() isSingleTab: boolean = false;
  @Input() customIcon: string = "drop-down";
	@Input() minDate: Date | Moment | string | undefined;
	@Input() maxDate: Date | Moment | string | undefined;

	@Output() dateChanged: EventEmitter<{ date: Date | null; viewMode: calendarView }> = new EventEmitter<{
		date: Date | null;
		viewMode: calendarView;
	}>();

	public dateTypes: ITab[] = [];

	public monthView: MatCalendarView = "year";
	public yearView: MatCalendarView = "multi-year";
	public isPopoverVisible: boolean = false;
	public selectedTabIndex: number = 0;

	constructor(private translocoService: TranslocoService, private _localeService: LocaleService) {
		super();

		this._localeService.systemLanguage$.pipe(takeUntil(this.unsubscribe$)).subscribe(res => {
			this.matCalendars?.first?.stateChanges.next();
			this.matCalendars?.last?.stateChanges.next();

			this.matCalendars?.first?.monthView._init();
			this.matCalendars?.last?.yearView._init();
		});
	}

	override ngOnChanges(changes: SimpleChanges): void {
		super.ngOnChanges(changes);

		if (changes["dateFormat"] && changes["dateFormat"].currentValue) {
			const selectedIndex = this.dateTypes.findIndex(row => row.id === changes["dateFormat"].currentValue);

			if (selectedIndex > -1) {
				this.tabChange(selectedIndex);
			}
		}

		if (changes["viewMode"] && changes["viewMode"].currentValue) {
			this.selectedTabIndex = this.dateTypes.findIndex(row => row.id === changes["viewMode"].currentValue);
		}
	}

	ngAfterViewInit(): void {
		setTimeout(() => {
			this.dateTypes = [
				{
					id: "month",
					label$: this.translocoService.selectTranslate("month", {}, "ui"),
					contentTemplate: this.calendarMonthTemplate
				},
				{
					id: "day",
					label$: this.translocoService.selectTranslate("day", {}, "ui"),
					contentTemplate: this.calendarDayTemplate
				}
			];
		}, TAB_LOAD_DELAY);
		//NOTE - currently year is not required
		// {
		//   id: "year",
		//   label$: this.translocoService.selectTranslate("year", {}, "ui"),
		//   contentTemplate: this.calendarYearTemplate
		// },
	}

	public yearSelected(date: Date) {
		this.selectedDate = date;
		this.yearView = "multi-year";
		this.viewMode = "year";
		this.isPopoverVisible = false;
		this.dateChanged.emit({ date: new Date(this.selectedDate), viewMode: this.viewMode });
	}

	public monthSelected(date: Date) {
		this.selectedDate = date;
		this.monthView = "year";
		this.viewMode = "month";
		this.isPopoverVisible = false;
		this.dateChanged.emit({ date: new Date(this.selectedDate), viewMode: this.viewMode });
	}

	public dateChange(date: Date) {
		this.selectedDate = date;
		this.viewMode = "day";
		this.isPopoverVisible = false;
		this.dateChanged.emit({ date: new Date(this.selectedDate), viewMode: this.viewMode });
	}

	public get selectedDateFormatted(): string {
		let formattedDate = "";

		if (!this.selectedDate) return formattedDate;

		switch (this.viewMode) {
			case "day":
				formattedDate =
					this._localeService.systemLanguage === TranslationLanguageEnum.THAI
						? convertDateTimeToBuddhistFormat(new Date(this.selectedDate), this.dateFormat)!
						: formatLocalDateTime(new Date(this.selectedDate), this.dateFormat);
				break;
			case "month":
				formattedDate =
					this._localeService.systemLanguage === TranslationLanguageEnum.THAI
						? convertDateTimeToBuddhistFormat(new Date(this.selectedDate), this.monthFormat)!
						: formatLocalDateTime(new Date(this.selectedDate), this.monthFormat);
				break;
			case "year":
				formattedDate =
					this._localeService.systemLanguage === TranslationLanguageEnum.THAI
						? convertDateTimeToBuddhistFormat(new Date(this.selectedDate), this.yearFormat)!
						: formatLocalDateTime(new Date(this.selectedDate), this.yearFormat);
				break;

			default:
				break;
		}

		return formattedDate;
	}

	public tabChange(tabValue: string | number) {
		this.selectedTabIndex = tabValue as number;
		this.viewMode = this.dateTypes[tabValue as number].id as calendarView;
	}

	public openPopover() {
		this.isPopoverVisible = true;

		switch (this.viewMode) {
			case "month":
				this.monthView = "year";
				break;
			case "year":
				this.yearView = "multi-year";
				break;

			default:
				break;
		}
	}
}
