import { Moment } from "moment";

import { CommonModule, DOCUMENT } from "@angular/common";
import { ChangeDetectorRef, Component, ComponentRef, ElementRef, EventEmitter, Inject, Input, OnInit, Output, Renderer2, TemplateRef, ViewChild, ViewContainerRef } from "@angular/core";
import { ReactiveFormsModule } from "@angular/forms";
import { DateFilterFn, MatCalendarCellCssClasses, MatDatepicker, MatDatepickerInputEvent, MatDatepickerModule } from "@angular/material/datepicker";
import { MatInputModule } from "@angular/material/input";
import { TRANSLOCO_SCOPE, TranslocoModule } from "@jsverse/transloco";
import { ButtonComponent } from "@ui/button/button.component";
import { IconComponent } from "@ui/icon/icon.component";
import { BaseControlComponent } from "@ui/shared-resources/components/base-control.component";

import { TextTitleComponent } from "../../text/text-title/text-title.component";
import { DatePickerFormatDirective } from "./custom-date-format.directive";
import { DatePickerCustomHeader } from "./datepicker-custom-header/datepicker-custom-header";
import { DatepickerCustomHeaderService } from "./datepicker-custom-header/datepicker-custom-header.service";
import { takeUntil } from "rxjs";
import { AptCalendarLegendsComponent } from "@shared/components/feature/apt-calendar-legends/apt-calendar-legends.component";

@Component({
	selector: "app-input-date",
	standalone: true,
	templateUrl: "./input-date.component.html",
	styleUrls: ["./input-date.component.scss"],
	providers: [
		{ provide: TRANSLOCO_SCOPE, useValue: "ui" },
	],
	imports: [
		CommonModule,
		MatInputModule,
		MatDatepickerModule,
		ReactiveFormsModule,
		IconComponent,
		ButtonComponent,
		TranslocoModule,
		TextTitleComponent,
    DatePickerFormatDirective,
	]
})
export class InputDateComponent extends BaseControlComponent implements OnInit {
  @ViewChild('picker') calendar!: ElementRef <HTMLElement> ;

	@Input() minDate: string | null = null;
	@Input() maxDate: string | null = null;
	@Input() startAt: Date | null;
	@Input() errorInvalidDate: string = "";
	@Input() filterInvalidDate: string = "";
	@Input() isLabel = true;
	@Input() isClearHidden = false;
	@Input() isPickerHidden = false;
	@Input() headerText: string | null = "";
	@Input() dateClass: (date: Date) => MatCalendarCellCssClasses;
	@Input() footerTemplate?: TemplateRef<any>;
	@Input() suffixIcon: string = "date-range";
	@Input() suffixIconClass: string = "";
	@Input() customDisplayFormat: string | null;
	@Input() dateLabelClass: string | null;
	@Input() dateFilterFn: DateFilterFn<Date | null>; // Note: use only static cases, like disabling the weekends, doesn't work for values that are constantly updating
  @Input() isCustomHeader: boolean = false;
  @Input() customFooterComponent?: ComponentRef<any>;

	@Output() dateChanged = new EventEmitter<Moment>();
	@Output() dateReset = new EventEmitter<void>();
	@Output() monthNavigate = new EventEmitter<string | null>();

  customHeaderComponent = DatePickerCustomHeader;

  constructor(
    private _navigationHelper: DatepickerCustomHeaderService,
    private _ViewContainerRef: ViewContainerRef,
    private _cdr: ChangeDetectorRef,
    @Inject(DOCUMENT) private document: Document
  ) {
    super();
  }

  ngOnInit(): void {
    if(this.isCustomHeader) {
      this._navigationHelper.
        _monthNavigationChange$
        .pipe(takeUntil(this.unsubscribe$))
        .subscribe(res => this.monthNavigate.emit(res));
    }
  }

	dateChangeHandler(event: MatDatepickerInputEvent<any, any>) {
		this.dateChanged.emit(event.value);
	}

	clearPicker($event: MouseEvent) {
		$event.stopPropagation();
		this.dateReset.emit();
		this.control.reset();
	}

  public appendComponent() {
    if(!this.customFooterComponent) return;

    const element: HTMLElement = this.customFooterComponent.location.nativeElement;
    element.contentEditable = 'false';

    setTimeout(() => {
      const matCalendars = this.document.getElementsByClassName('mat-datepicker-content-container');

      if (matCalendars.length > 0) {
        const firstMatCalendar = matCalendars[0];

        firstMatCalendar.appendChild(this.document.createElement("div")).appendChild(element);
      } else {
        console.error('mat-calendar element not found');
      }
    }, 100);
  }
}
