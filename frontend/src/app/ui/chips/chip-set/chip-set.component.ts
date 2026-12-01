import { CommonModule } from "@angular/common";
import {
	Component,
	ElementRef,
	EventEmitter,
	Input,
	OnChanges,
	OnInit,
	Output,
	SimpleChanges,
	ViewChild
} from "@angular/core";
import { MatButtonModule } from "@angular/material/button";
import { MatChipsModule } from "@angular/material/chips";
import { MatMenuModule } from "@angular/material/menu";
import { MatTooltipModule, TooltipPosition } from "@angular/material/tooltip";
import { IsEmptyPipe } from "@shared/pipes/is-empty.pipe";
import { ButtonComponent } from "@ui/button/button.component";
import { IChipSet } from "@ui/chips/chips.interfaces";
import { IconComponent } from "@ui/icon/icon.component";
import { BaseUiComponent } from "@ui/shared-resources/components/base-ui.component";
import { Status } from "@ui/shared-resources/computed-types/status.type";

import { ChipsSize, ChipsVariant } from "../chips.type";

@Component({
	selector: "app-chip-set",
	standalone: true,
	imports: [
		CommonModule,
		MatChipsModule,
		MatMenuModule,
		IconComponent,
		IsEmptyPipe,
		ButtonComponent,
		MatButtonModule,
		MatTooltipModule,
    ButtonComponent
	],
	templateUrl: "./chip-set.component.html",
	styleUrls: ["./chip-set.component.scss"]
})
export class ChipSetComponent extends BaseUiComponent implements OnInit, OnChanges {
	@ViewChild("chipsContent", { read: ElementRef }) public chipsContent: ElementRef<any>;

	@Input() list: IChipSet[] | string | number | null = [];
	@Input() isClickable: boolean = true;
	@Input() isRemovable: boolean = false;
	@Input() size: ChipsSize = "sm";
	@Input() variant: ChipsVariant = "flat";
	@Input() status: Status = "none";
	@Input() displayedChipCount: number | undefined = 1;
	@Input() iconColor: string;
	@Input() iconPrefix: string;
	@Input() iconSuffix: string;
	@Input() iconSuffixMessage: string | undefined;
	@Input() classChipNumber: string;
	@Input() isDashHidden: boolean = false;
	@Input() isScrollChip: boolean = false;
	@Input() isWrap: boolean = true;
	@Input() showOnlyOneIcon: boolean = false;
	@Input() isChipsEllipsis: boolean = false;
	@Input() showToolTip: boolean = false;
	@Input() isIconPlus: boolean = true;
	@Input() tooltipText: string;
	@Input() tooltipPosition: TooltipPosition;
	@Input() scrollableChipWidth: string = "200px";
	@Input() isScrollIconFilled: boolean = false;
	@Input() iconToolTip: string;

	// [To make its color inverse]
	@Input() isInverse: boolean = false;
	@Input() isInverseChipCount: boolean = false;
	@Input() isCountChipRounded: boolean = false;
	@Input() isCountChipBase: boolean = true;
	@Input() isConcealPatient: boolean = false;
	@Input() isDoctorDaignosis: boolean = false;
  @Input() customClass:string = ""
  @Input() customLabelClass:string = ""

	@Output() removedChip = new EventEmitter<IChipSet>();
	@Output() chipItemClicked = new EventEmitter<IChipSet>();

	displayedList: IChipSet[] = [];
  rightArrowDisabled: boolean= false;
  leftArrowDisabled: boolean = false;



  ngOnInit() {
		if (this.list) {
			this.setDisplayedList();
		}
	}

	ngOnChanges(changes: SimpleChanges) {
		if (changes["list"] && !changes["list"].firstChange) {
			if (!changes["list"].currentValue) {
				this.displayedList = [];
			} else {
				this.setDisplayedList();
			}
		}
	}

	setDisplayedList() {
		this.displayedList =
			typeof this.list === "string" || typeof this.list === "number"
				? [
						{
							id: this.list,
							value: this.list
						}
				  ]
				: (this.list as IChipSet[]);
	}

	remove(item: IChipSet): void {
		this.removedChip.emit(item);
	}
  scrollRight() {
    const container = this.chipsContent.nativeElement;
    const maxScrollLeft = container.scrollWidth - container.clientWidth;
    container.scrollTo({
      left: container.scrollLeft + 120,
      behavior: "smooth"
    });
    this.rightArrowDisabled = container.scrollLeft >= maxScrollLeft ? true : false;
    this.leftArrowDisabled = false;
  }

  scrollLeft() {
    const container = this.chipsContent.nativeElement;
    container.scrollTo({
      left: container.scrollLeft - 120,
      behavior: "smooth"
    });
    this.leftArrowDisabled = container.scrollLeft === 0 ? true : false;
    this.rightArrowDisabled = false;
  }

	scrollEvent(event: WheelEvent) {
		if (event.deltaX > 0) {

			this.scrollRight();
		} else {

			this.scrollLeft();
		}
	}

	onChipItemClicked(item: IChipSet) {
		this.chipItemClicked.emit(item);
	}
}
