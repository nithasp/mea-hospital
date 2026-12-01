import { Component, EventEmitter, Input, OnDestroy, OnInit, Output, ViewChild } from "@angular/core";
import { CommonModule } from "@angular/common";
import { FormControl, FormsModule, Validators } from "@angular/forms";
import { formatDate, formatLocalDateTime, getCurrentLocalDateTime, getCurrentLocalTime, getDifferenceBetweenTwoTimes } from "@shared/functions/date.functions";
import { IconComponent } from "@ui/icon/icon.component";
import { InputTextComponent } from "@ui/controls/input-text/input-text.component";
import { ButtonComponent } from "@ui/button/button.component";
import { TimerEnumStatus } from "./TimeStatusEnum";
import { TIME_REGEX } from "@shared/constants/regexp";
import { Subscription, fromEvent, timer } from "rxjs";
import { TRANSLOCO_SCOPE, TranslocoModule } from "@jsverse/transloco";
import { FormatTimePipe } from "@shared/pipes/format-time.pipe";
import { ActivatedRoute } from "@angular/router";
import { PopoverModule } from "../../../../ui/popover/popover.module";

@Component({
	selector: "app-timer",
	standalone: true,
	templateUrl: "./timer.component.html",
	styleUrls: ["./timer.component.scss"],
	providers: [{ provide: TRANSLOCO_SCOPE, useValue: "shared" }],
	imports: [
    CommonModule,
    FormsModule,
    IconComponent,
    InputTextComponent,
    ButtonComponent,
    TranslocoModule,
    FormatTimePipe,
    PopoverModule
]
})
export class TimerComponent implements OnInit, OnDestroy {
	public statusEnum = TimerEnumStatus;
	@Input() todayDate = new FormControl(formatDate(getCurrentLocalDateTime(), "DD-MM-YYYY"));
	@Input() startingTime = new FormControl("00:00", [Validators.pattern(TIME_REGEX)]);
	@Input() endingTime = new FormControl("00:00", [Validators.pattern(TIME_REGEX)]);
	@Input() showTimeIcon: boolean = true;
	@Input() status = new FormControl(this.statusEnum.START);
	@Input() mode: "add" | "edit";
	@Input() isTimer:boolean = true;
  @Input() isViewOnly:boolean;

	@Output() timerUpdate = new EventEmitter<void>();

	private timerSubscription: Subscription;
	private startTime: any;
	public elapsedTime: string | null = "00:00";
	private startTimePrevValue: string | null;
	private endTimePrevValue: string | null;
	public currentDate = getCurrentLocalDateTime("HH:mm");
  	public currentTime = getCurrentLocalTime("HH:mm");
    public showCompleteDate:boolean=false;

	public isEndTimeEditable: boolean = false;
  public isPopoverOpen = false;
  public duration: any;

	constructor(private activeRoute: ActivatedRoute) {
		this.isViewOnly = this.activeRoute.snapshot.data["isViewOnly"];
	}

	ngOnInit(): void {
   this.checkPopover()
   this.getDuration()
		if (this.isTimer) {
			this.initTimer();
		} else {
			this.initCompletionDate();
		}
	}

	private initTimer() {
		if (this.mode === "edit" && (!this.status.value || this.status.value === this.statusEnum.YET_TO_START))
			this.status.setValue(this.statusEnum.START);

		if (this.mode === "add") this.status.setValue(this.statusEnum.YET_TO_START);

		if (!this.endingTime.value) {
			this.endingTime.setValue("00:00");
		}

		this.startingTime.markAsTouched();
		this.elapsedTime = this.endingTime.value;
		this.endingTime.markAsTouched();
		fromEvent(window, "beforeunload").subscribe(() => {
			this.stopTimer();
		});
		this.startTimePrevValue = this.startingTime.value;
		this.endTimePrevValue = this.endingTime.value;
	}

	private initCompletionDate() {
		if (this.mode === "edit" && (!this.status.value || this.status.value === this.statusEnum.YET_TO_START))
			this.status.setValue(this.statusEnum.START);

		if (this.mode === "add") this.status.setValue(this.statusEnum.YET_TO_START);

		if (!this.endingTime.value) {
			this.endingTime.setValue("00:00");
		}

		this.startingTime.markAsTouched();
		this.currentDate = getCurrentLocalDateTime("HH:mm");
		this.endingTime.markAsTouched();
		this.startTimePrevValue = this.startingTime.value;
		this.endTimePrevValue =this.currentDate
	}

	public StartTimerOrDate() {
		if (this.isTimer) {
			this.startTimer();
		} else {
			this.completionDate();
		}
	}

	public startTimer() {
		this.startingTime.setValue(formatLocalDateTime(new Date(), "HH:mm"));
		this.status.setValue(this.statusEnum.PROCEDURE_STARTED);
		this.startTime = Date.now();
		this.timerSubscription = timer(0, 10000).subscribe(() => {
			this.updateElapsedTime();
		});
		this.timerUpdate.emit();
		this.startTimePrevValue = this.startingTime.value;
	}

	private completionDate() {
		this.startingTime.setValue(this.currentTime);
		this.status.setValue(this.statusEnum.PROCEDURE_STARTED);
		this.startTime = this.currentTime;
		this.timerUpdate.emit();
    this.startTimePrevValue = getCurrentLocalDateTime("HH:mm")
	}

	updateElapsedTime() {
		if (this.isTimer) {
			const currentTime = Date.now();
			const elapsedMilliseconds = currentTime - this.startTime;
			const hours = Math.floor(elapsedMilliseconds / 3600000);
			const remainingMilliseconds = elapsedMilliseconds % 3600000;
			const minutes = Math.floor(remainingMilliseconds / 60000);
			this.elapsedTime = this.formatTime(hours, minutes);
		}
	}

	formatTime(hours: number, minutes: number): string {
		const formattedHours = hours < 10 ? `0${hours}` : `${hours}`;
		const formattedMinutes = minutes < 10 ? `0${minutes}` : `${minutes}`;
		return `${formattedHours}:${formattedMinutes}`;
	}

	public stopTimer() {
		if (this.isTimer) {
			this.stopTimers();
		} else {
			this.getCompletionDate();
		}
	}

	private stopTimers() {
		if (this.status.value === this.statusEnum.START || this.status.value === this.statusEnum.PROCEDURE_STARTED) {
			this.elapsedTime = this.elapsedTime === "00:00" ? "00:01" : this.elapsedTime;
		}
		this.endingTime.setValue(this.elapsedTime);
		this.status.setValue(this.statusEnum.PROCEDURE_DONE);
		if (this.timerSubscription) {
			this.timerSubscription.unsubscribe();
		}
		if (this.endTimePrevValue !== this.endingTime.value) {
			this.timerUpdate.emit();
		}
		this.endTimePrevValue = this.endingTime.value;
	}

	private getCompletionDate() {
    this.showCompleteDate=true
		this.endingTime.setValue(getCurrentLocalDateTime("HH:mm"));
		this.status.setValue(this.statusEnum.PROCEDURE_DONE);
		if (this.endTimePrevValue !== this.endingTime.value) {
			this.timerUpdate.emit();
		}
		this.endTimePrevValue = this.endingTime.value;
    this.getDuration()
    this.isPopoverOpen=true
	}

	public resetDateorTimer() {
		if (this.isTimer) {
			this.resetTimer();
		} else {
			this.resetCompletedDate();
		}
	}

	public resetTimer() {
		if (this.status.value === this.statusEnum.PROCEDURE_DONE) {
			this.startingTime.setValue("00:00");
			this.endingTime.setValue("00:00");
			this.elapsedTime = this.endingTime.value;
			this.status.setValue(this.statusEnum.START);
		}
		if (this.timerSubscription) {
			this.timerSubscription.unsubscribe();
		}
		this.timerUpdate.emit();
		this.startTimePrevValue = this.startingTime.value;
		this.endTimePrevValue = this.endingTime.value;
	}

	private resetCompletedDate() {
		if (this.status.value === this.statusEnum.PROCEDURE_DONE) {
			this.startingTime.setValue("00:00");
			this.endingTime.setValue("00:00");
			this.currentDate = getCurrentLocalDateTime("HH:mm");
			this.status.setValue(this.statusEnum.START);
		}
		this.timerUpdate.emit();
		this.startTimePrevValue = this.startingTime.value;
		this.endTimePrevValue = this.endingTime.value;
    this.showCompleteDate= false;
	}

	timeFocus() {
		this.showTimeIcon = false;
		this.getDuration();
	}

	timeBlur() {
		this.showTimeIcon = true;
		this.getDuration();
		if (this.startTimePrevValue !== this.startingTime.value || this.endTimePrevValue !== this.endingTime.value) {
			this.timerUpdate.emit();
		}
	}

public closePopover() {
    this.isPopoverOpen = false;
    setTimeout(() => {
        this.checkPopover();
    }, 2000);
}

private checkPopover(){
if(this.status.value === this.statusEnum.PROCEDURE_DONE || this.statusEnum.PROCEDURE_COMPLETED){
  this.isPopoverOpen=true
}
}
private getDuration(){
  if(this.startingTime.value && this.endingTime.value){
  this.duration = getDifferenceBetweenTwoTimes( this.startingTime.value!,this.endingTime.value!)
}
}
	ngOnDestroy() {
		if (this.status.value === this.statusEnum.PROCEDURE_STARTED) this.stopTimer();
	}
}
