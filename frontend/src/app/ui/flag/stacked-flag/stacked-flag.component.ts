import { Component, EventEmitter, Input, Output } from "@angular/core";
import { CommonModule } from "@angular/common";
import { FlagComponent } from "../flag.component";
import { TRANSLOCO_SCOPE, TranslocoModule } from "@jsverse/transloco";
import { IFlag } from "@ui/shared-resources/interfaces/IFlag";
import { ButtonComponent } from "@ui/button/button.component";
import { IconComponent } from "@ui/icon/icon.component";
import { Status } from "@ui/shared-resources/computed-types/status.type";
import { FlagSize } from "../flag.type";
import { Observable } from "rxjs";

@Component({
	selector: "app-stacked-flag",
	standalone: true,
	imports: [CommonModule, TranslocoModule, FlagComponent, ButtonComponent, IconComponent],
	templateUrl: "./stacked-flag.component.html",
	styleUrls: ["./stacked-flag.component.scss"],
	providers: [{ provide: TRANSLOCO_SCOPE, useValue: "ui" }]
})
export class StackedFlagComponent {
	@Input() flagData: IFlag[] = [];
	@Input() isClosable: boolean = true;
	@Input() title: string = "";
	@Input() title$: Observable<string>;
	@Input() status: Status = "primary";
	@Input() icon: string = "";
	@Input() size: FlagSize | string = "md";
	@Input() classTitle: string = "";
	@Input() isBold: boolean = true;
	@Input() isCustomContent: boolean = false;
	@Input() maxHeight: string = "12rem";

	@Output() handleStackedClose = new EventEmitter<void>();
	@Output() handleIndividualClose = new EventEmitter<IFlag>();

	public isOpen: boolean = true;

	public get height(): string {
		if (!this.isOpen) {
			return "3rem";
		}

		return this.isOpen && this.flagData.length < 5
			? this.flagData.length * 24 + this.flagData.length * 12 * 2 + "px"
			: this.maxHeight;
	}

	public toggleOpen() {
		this.isOpen = !this.isOpen;
	}

	public closeFlag(flag: IFlag) {
		this.handleIndividualClose.emit(flag);
	}

	public closeStackedFlag() {
		this.handleStackedClose.emit();
	}
}
