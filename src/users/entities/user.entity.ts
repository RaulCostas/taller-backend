import { Column, Entity, PrimaryGeneratedColumn } from 'typeorm';

@Entity('users')
export class User {
    @PrimaryGeneratedColumn()
    id: number;

    @Column('text')
    name: string;

    @Column('text', { unique: true })
    email: string;

    @Column('text')
    password?: string;

    @Column('text', { nullable: true })
    foto?: string;

    @Column('text', { default: 'activo' })
    estado: string;
}
