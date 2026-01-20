// Máquina de Estados: Agendamento de Aula
export enum BookingStatus {
    PENDING = 'pending',
    CONFIRMED = 'confirmed',
    IN_PROGRESS = 'in_progress',
    COMPLETED = 'completed',
    CANCELLED_BY_STUDENT = 'cancelled_by_student',
    CANCELLED_BY_INSTRUCTOR = 'cancelled_by_instructor',
    EXPIRED = 'expired',
    NO_SHOW = 'no_show',
}

export enum BookingEvent {
    INSTRUCTOR_CONFIRMS = 'instructor_confirms',
    CLASS_STARTS = 'class_starts',
    CLASS_ENDS = 'class_ends',
    STUDENT_CANCELS = 'student_cancels',
    INSTRUCTOR_CANCELS = 'instructor_cancels',
    TIME_EXPIRES = 'time_expires',
    STUDENT_NO_SHOW = 'student_no_show',
}

export interface BookingTransitionResult {
    success: boolean;
    newStatus: BookingStatus;
    errorMessage?: string;
}

/**
 * DIAGRAMA DE ESTADOS:
 * 
 *                    ┌─────────────┐
 *                    │   PENDING   │
 *                    └──────┬──────┘
 *                           │
 *        ┌──────────────────┼──────────────────┐
 *        │                  │                  │
 *   instructor_confirms  student_cancels  time_expires
 *        │                  │                  │
 *        ▼                  ▼                  ▼
 * ┌────────────┐   ┌──────────────┐    ┌──────────┐
 * │ CONFIRMED  │   │ CANCELLED_BY │    │ EXPIRED  │
 * └─────┬──────┘   │   STUDENT    │    └──────────┘
 *       │          └──────────────┘
 *       │
 *  ┌────┴─────┐
 *  │          │
 * class_starts  instructor_cancels
 *  │          │
 *  ▼          ▼
 * ┌────────────┐  ┌──────────────┐
 * │IN_PROGRESS │  │ CANCELLED_BY │
 * └─────┬──────┘  │  INSTRUCTOR  │
 *       │         └──────────────┘
 *  ┌────┴─────┐
 *  │          │
 * class_ends  student_no_show
 *  │          │
 *  ▼          ▼
 * ┌─────────┐  ┌──────────┐
 * │COMPLETED│  │ NO_SHOW  │
 * └─────────┘  └──────────┘
 */

export class BookingStateMachine {
    private currentStatus: BookingStatus;

    constructor(initialStatus: BookingStatus = BookingStatus.PENDING) {
        this.currentStatus = initialStatus;
    }

    getCurrentStatus(): BookingStatus {
        return this.currentStatus;
    }

    transition(event: BookingEvent): BookingTransitionResult {
        const validTransitions: Record<BookingStatus, Partial<Record<BookingEvent, BookingStatus>>> = {
            [BookingStatus.PENDING]: {
                [BookingEvent.INSTRUCTOR_CONFIRMS]: BookingStatus.CONFIRMED,
                [BookingEvent.STUDENT_CANCELS]: BookingStatus.CANCELLED_BY_STUDENT,
                [BookingEvent.TIME_EXPIRES]: BookingStatus.EXPIRED,
            },
            [BookingStatus.CONFIRMED]: {
                [BookingEvent.CLASS_STARTS]: BookingStatus.IN_PROGRESS,
                [BookingEvent.INSTRUCTOR_CANCELS]: BookingStatus.CANCELLED_BY_INSTRUCTOR,
                [BookingEvent.STUDENT_CANCELS]: BookingStatus.CANCELLED_BY_STUDENT,
            },
            [BookingStatus.IN_PROGRESS]: {
                [BookingEvent.CLASS_ENDS]: BookingStatus.COMPLETED,
                [BookingEvent.STUDENT_NO_SHOW]: BookingStatus.NO_SHOW,
            },
            // Estados finais não têm transições
            [BookingStatus.COMPLETED]: {},
            [BookingStatus.CANCELLED_BY_STUDENT]: {},
            [BookingStatus.CANCELLED_BY_INSTRUCTOR]: {},
            [BookingStatus.EXPIRED]: {},
            [BookingStatus.NO_SHOW]: {},
        };

        const newStatus = validTransitions[this.currentStatus]?.[event];

        if (newStatus) {
            this.currentStatus = newStatus;
            return {
                success: true,
                newStatus,
            };
        }

        return {
            success: false,
            newStatus: this.currentStatus,
            errorMessage: `Transição inválida: ${event} não permitido em estado ${this.currentStatus}`,
        };
    }

    // Helper para verificar se é estado final
    isFinalState(): boolean {
        const finalStates = [
            BookingStatus.COMPLETED,
            BookingStatus.CANCELLED_BY_STUDENT,
            BookingStatus.CANCELLED_BY_INSTRUCTOR,
            BookingStatus.EXPIRED,
            BookingStatus.NO_SHOW,
        ];
        return finalStates.includes(this.currentStatus);
    }
}
