create extension if not exists vector;

create table users (
  id serial primary key,
  email text unique not null,
  password_hash text not null
);

create table documents (
  id serial primary key,
  user_id int not null references users on delete cascade,
  name text not null,
  content text not null,
  created_at timestamptz default now()
);

create table chunks (
  id serial primary key,
  document_id int not null references documents on delete cascade,
  content text not null,
  embedding vector(384) not null
);
