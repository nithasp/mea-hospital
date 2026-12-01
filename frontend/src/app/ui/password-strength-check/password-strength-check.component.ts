import { CommonModule } from "@angular/common";
import { Component, EventEmitter, Input, OnChanges, Output, SimpleChanges } from "@angular/core";
import { TRANSLOCO_SCOPE, TranslocoModule, TranslocoService } from "@jsverse/transloco";
import { IconComponent } from "@ui/icon/icon.component";
import { IPasswordStatus } from "@ui/password-strength-check/IPasswordStatus";

@Component({
	selector: "app-password-strength-check",
	standalone: true,
	imports: [CommonModule, IconComponent, TranslocoModule],
	templateUrl: "./password-strength-check.component.html",
	styleUrls: ["./password-strength-check.component.scss"],
	providers: [{ provide: TRANSLOCO_SCOPE, useValue: "ui" }]
})
export class PasswordStrengthCheckComponent implements OnChanges {
	@Input() passwordToCheck: string;
	@Output() isPasswordValid = new EventEmitter<boolean>();

	bar: string[] = [];
	strengthMessage = "";
	statusConfig: IPasswordStatus[];
	private colors = ["#EF4444", "#EAB308", "#22C55E"];

	constructor(private translocoService: TranslocoService) {
		this.setStatusConfig();
	}

	setStatusConfig() {
		this.statusConfig = [
			{
				name: "minLength",
				icon: "false",
				classRoot: "text-warn-default",
				message: this.translocoService.translate("Min. 8 characters", {}, "ui"),
				regex: /.{8,}/
			},
			{
				name: "lowerCase",
				icon: "false",
				classRoot: "text-warn-default",
				message: this.translocoService.translate("Lower case", {}, "ui"),
				regex: /[a-z]/
			},
			{
				name: "upperCase",
				icon: "false",
				classRoot: "text-warn-default",
				message: this.translocoService.translate("Upper case", {}, "ui"),
				regex: /[A-Z]/
			},
			{
				name: "number",
				icon: "false",
				classRoot: "text-warn-default",
				message: this.translocoService.translate("Numbers", {}, "ui"),
				regex: /\d/
			},
			{
				name: "symbol",
				icon: "false",
				classRoot: "text-warn-default",
				message: "Symbols",
				regex: /[ !@#$%^&*()_+\-=\[\]{};':"\\|,.<>\/?]/
			}
		];
	}

	ngOnChanges(changes: SimpleChanges): void {
		const password = changes["passwordToCheck"].currentValue;
		this.setBarColors(3, "#DDD");
		if (password) {
			const colorConfig = this.getColor(this.checkStrength(password));
			this.setBarColors(colorConfig.idx, colorConfig.col);
			this.isPasswordValid.emit(this.checkStrength(password) === 30);
		} else {
			this.strengthMessage = "";
			this.setStatusConfig();
		}
	}

	private checkStrength(password: string) {
		if (this.checkRegexAndSetStatus(password) >= 3) {
			if (this.checkRegexAndSetStatus(password) === 5) return 30;
			return 20;
		}
		return 10;
	}

	private checkRegexAndSetStatus(password: string) {
		this.statusConfig.forEach((condition, index) => {
			if (condition.regex.test(password)) {
				this.statusConfig[index].classRoot = "text-green-500";
				this.statusConfig[index].icon = "true";
			} else {
				this.statusConfig[index].classRoot = "text-warn-default";
				this.statusConfig[index].icon = "false";
			}
		});

		return this.statusConfig.filter(value => value.icon === "true").length;
	}

	private getColor(strength: number) {
		let idx = 0;
		if (strength <= 10) {
			idx = 0;
			this.strengthMessage = this.translocoService.translate("Too weak", {}, "ui");
		} else if (strength <= 20) {
			idx = 1;
			this.strengthMessage = this.translocoService.translate("Could be stronger", {}, "ui");
		} else if (strength <= 30) {
			idx = 2;
			this.strengthMessage = this.translocoService.translate("Strong password", {}, "ui");
		}
		return {
			idx: idx + 1,
			col: this.colors[idx]
		};
	}

	private setBarColors(count: number, color: string) {
		for (let n = 0; n < count; n++) {
			this.bar[n] = color as string;
		}
	}
}
