import {
  ChangeDetectionStrategy,
  ChangeDetectorRef,
  Component,
  EventEmitter,
  Inject,
  Output,
} from '@angular/core';
import { MatCalendar, MatCalendarHeader, MatDatepickerIntl } from '@angular/material/datepicker';
import { CommonModule } from '@angular/common';
import { ButtonComponent } from '@ui/button/button.component';
import { IconComponent } from '@ui/icon/icon.component';
import { addDuration, formatDate, formatDateTime, subtractDuration } from '@shared/functions';
import { DatepickerCustomHeaderService } from './datepicker-custom-header.service';
import { DateAdapter, MAT_DATE_FORMATS, MatDateFormats } from '@angular/material/core';

/** Custom header component for datepicker. */
@Component({
  selector: 'date-picker-custom-header',
  templateUrl: './datepicker-custom-header.html',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    CommonModule,
    ButtonComponent,
    IconComponent
  ]
})
export class DatePickerCustomHeader extends MatCalendarHeader<any> {
  @Output() monthNavigate = new EventEmitter<string>();

  constructor(
    _intl: MatDatepickerIntl,
    calendar: MatCalendar<any>,
    _dateAdapter: DateAdapter<any>,
    @Inject(MAT_DATE_FORMATS) _dateFormats: MatDateFormats,
    changeDetectorRef: ChangeDetectorRef,
    private _navigationHelper: DatepickerCustomHeaderService
  ) {
    super(_intl, calendar, _dateAdapter, _dateFormats, changeDetectorRef);
  }

  /** Handles user clicks on the period label. */
  override currentPeriodClicked(): void {
    this.calendar.currentView = this.calendar.currentView == 'month' ? 'multi-year' : 'month';
  }

  /** Handles user clicks on the previous button. */
  customPrev(): void {
    const formatDateTime = formatDate(this.calendar.activeDate);
    
    this.monthNavigate.emit(subtractDuration(formatDateTime, 1, "month").format("01-MM-YYYY"));
    this._navigationHelper.setCurrentMonthInfo(subtractDuration(formatDateTime, 1, "month").format("01-MM-YYYY"))
    this.previousClicked();
  }

  /** Handles user clicks on the next button. */
  customNext(): void {
    const formatDateTime = formatDate(this.calendar.activeDate);
    
    this.monthNavigate.emit(addDuration(formatDateTime, 1, "month").format("01-MM-YYYY"));
    this._navigationHelper.setCurrentMonthInfo(addDuration(formatDateTime, 1, "month").format("01-MM-YYYY"))
    this.nextClicked();
  }
}