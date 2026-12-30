import type { SupabaseClient } from '@supabase/supabase-js';

import type { Database } from 'database.types';
import { describe, expectTypeOf, test } from 'vitest';

import { fetchDataFromSupabase } from './data-loader';
import type { DataLoader } from './data-loader-types';

type Task = Database['public']['Tables']['tasks']['Row'];
type Client = SupabaseClient<Database>;

type DatabaseV14 = {
  __InternalSupabase: {
    PostgrestVersion: '14.5';
  };
  public: Database['public'];
};
type DatabaseV13 = {
  __InternalSupabase: {
    PostgrestVersion: '13.0.5';
  };
  public: Database['public'];
};
type DatabaseV12 = {
  __InternalSupabase: {
    PostgrestVersion: '12';
  };
  public: Database['public'];
};
type DatabaseFuture = {
  __InternalSupabase: {
    PostgrestVersion: '15.0';
  };
  public: Database['public'];
};
type DatabaseWithoutInternals = Omit<DatabaseV14, '__InternalSupabase'>;
type DatabaseWithoutPublic = {
  private: Database['public'];
};

type ClientV14 = SupabaseClient<DatabaseV14>;
type ClientV13 = SupabaseClient<DatabaseV13>;
type ClientV12 = SupabaseClient<DatabaseV12>;
type ClientFuture = SupabaseClient<DatabaseFuture>;
type ClientWithoutInternals = SupabaseClient<DatabaseWithoutInternals>;
type ClientWithExplicitSchema = SupabaseClient<DatabaseV14, 'public'>;
type ClientWithExplicitVersion = SupabaseClient<
  Database,
  { PostgrestVersion: '14.5' }
>;

// These types silently degraded to `any` when postgrest-js changed its
// internal file layout, so every assertion also guards against `any`.
describe('DataLoader.Data', () => {
  test('star selection returns the full row', () => {
    type Result = DataLoader.Data<Database, 'tasks'>;

    expectTypeOf<Result>().not.toBeAny();
    expectTypeOf<Result>().toEqualTypeOf<Task>();
  });

  test('string selection is parsed by postgrest-js', () => {
    type Result = DataLoader.Data<Database, 'tasks', 'id, name'>;

    expectTypeOf<Result>().not.toBeAny();
    expectTypeOf<Result>().toEqualTypeOf<{ id: number; name: string }>();
  });

  test('array selection maps the picked columns', () => {
    type Result = DataLoader.Data<Database, 'tasks', ['id', 'done']>;

    expectTypeOf<Result>().not.toBeAny();
    expectTypeOf<Result>().toMatchTypeOf<{ id: number; done: boolean }>();
  });

  test('uses PostgrestVersion from __InternalSupabase by default', () => {
    type ResultV14 = DataLoader.Data<
      DatabaseV14,
      'users',
      'id, ...tasks(name)'
    >;

    expectTypeOf<ResultV14>().not.toBeAny();
    expectTypeOf<ResultV14>().toEqualTypeOf<{ id: string; name: string[] }>();
  });
});

describe('PostgrestVersion compatibility', () => {
  test('extracts Database and ClientOptions across PostgREST versions', () => {
    expectTypeOf<
      DataLoader.ExtractDatabase<ClientV14>
    >().toEqualTypeOf<DatabaseV14>();
    expectTypeOf<
      DataLoader.ExtractDatabase<ClientV13>
    >().toEqualTypeOf<DatabaseV13>();
    expectTypeOf<
      DataLoader.ExtractDatabase<ClientV12>
    >().toEqualTypeOf<DatabaseV12>();
    expectTypeOf<
      DataLoader.ExtractDatabase<ClientWithoutInternals>
    >().toEqualTypeOf<DatabaseWithoutInternals>();
    expectTypeOf<
      DataLoader.ExtractDatabase<ClientWithExplicitSchema>
    >().toEqualTypeOf<DatabaseV14>();
    expectTypeOf<
      DataLoader.ExtractDatabase<ClientWithExplicitVersion>
    >().toEqualTypeOf<Database>();

    expectTypeOf<DataLoader.ExtractClientOptions<ClientV14>>().toEqualTypeOf<{
      PostgrestVersion: '14.5';
    }>();
    expectTypeOf<
      DataLoader.ExtractClientOptions<ClientWithExplicitVersion>
    >().toEqualTypeOf<{
      PostgrestVersion: '14.5';
    }>();
    expectTypeOf<DataLoader.ExtractClientOptions<Client>>().toEqualTypeOf<{
      PostgrestVersion: '12';
    }>();
  });

  test('fetchDataFromSupabase accepts Supabase CLI v2.84+ Database types (PostgrestVersion 14.5)', () => {
    const loadV14 = (client: ClientV14) =>
      fetchDataFromSupabase({ client, table: 'tasks', select: 'id, name' });
    const loadV13 = (client: ClientV13) =>
      fetchDataFromSupabase({ client, table: 'tasks', select: 'id, name' });
    const loadV12 = (client: ClientV12) =>
      fetchDataFromSupabase({ client, table: 'tasks', select: 'id, name' });
    const loadFuture = (client: ClientFuture) =>
      fetchDataFromSupabase({ client, table: 'tasks', select: 'id, name' });
    const loadWithoutInternals = (client: ClientWithoutInternals) =>
      fetchDataFromSupabase({ client, table: 'tasks', select: 'id, name' });
    const loadExplicitSchema = (client: ClientWithExplicitSchema) =>
      fetchDataFromSupabase({ client, table: 'tasks', select: 'id, name' });
    const loadExplicitVersion = (client: ClientWithExplicitVersion) =>
      fetchDataFromSupabase({
        client,
        table: 'users',
        select: 'id, ...tasks(name)',
      });

    type RowsV14 = Awaited<ReturnType<typeof loadV14>>['data'];
    type RowsV13 = Awaited<ReturnType<typeof loadV13>>['data'];
    type RowsV12 = Awaited<ReturnType<typeof loadV12>>['data'];
    type RowsFuture = Awaited<ReturnType<typeof loadFuture>>['data'];
    type RowsWithoutInternals = Awaited<
      ReturnType<typeof loadWithoutInternals>
    >['data'];
    type RowsExplicitSchema = Awaited<
      ReturnType<typeof loadExplicitSchema>
    >['data'];
    type RowsExplicitVersion = Awaited<
      ReturnType<typeof loadExplicitVersion>
    >['data'];

    expectTypeOf<RowsV14>().not.toBeAny();
    expectTypeOf<RowsV14>().toEqualTypeOf<
      Array<{ id: number; name: string }>
    >();
    expectTypeOf<RowsV13>().toEqualTypeOf<
      Array<{ id: number; name: string }>
    >();
    expectTypeOf<RowsV12>().toEqualTypeOf<
      Array<{ id: number; name: string }>
    >();
    expectTypeOf<RowsFuture>().not.toBeAny();
    expectTypeOf<RowsFuture>().toEqualTypeOf<
      Array<{ id: number; name: string }>
    >();
    expectTypeOf<RowsWithoutInternals>().toEqualTypeOf<
      Array<{ id: number; name: string }>
    >();
    expectTypeOf<RowsExplicitSchema>().toEqualTypeOf<
      Array<{ id: number; name: string }>
    >();
    expectTypeOf<RowsExplicitVersion>().not.toBeAny();
    expectTypeOf<RowsExplicitVersion>().toEqualTypeOf<
      Array<{ id: string; name: string[] }>
    >();
  });

  test('DataLoaderProps and QueryBuilder work with PostgrestVersion 14.5', () => {
    type Where = NonNullable<
      DataLoader.DataLoaderProps<ClientV14, 'tasks'>['where']
    >;
    type Builder =
      Extract<Where, (...args: never[]) => unknown> extends (
        query: infer Query,
      ) => unknown
        ? Query
        : never;

    expectTypeOf<Builder>().not.toBeAny();
    expectTypeOf<Builder>().toEqualTypeOf<
      DataLoader.QueryBuilder<ClientV14, 'tasks'>
    >();

    const loadWithWhere = (client: ClientV14) =>
      fetchDataFromSupabase({
        client,
        table: 'tasks',
        select: 'id, name',
        where: (query) => query.eq('id', 1),
      });

    type Rows = Awaited<ReturnType<typeof loadWithWhere>>['data'];
    expectTypeOf<Rows>().toEqualTypeOf<Array<{ id: number; name: string }>>();
  });

  test('still rejects non-clients and clients without a public schema', () => {
    type BadClient = SupabaseClient<DatabaseWithoutPublic, 'private'>;
    type BadPublicClient = SupabaseClient<{ public: { notASchema: true } }>;
    type NotAClient = { notAClient: true };
    // @ts-expect-error DatabaseWithoutPublic does not satisfy DataLoader.GenericDatabase
    type _InvalidProps = DataLoader.DataLoaderProps<BadClient, never>;
    // @ts-expect-error plain object is not a SupabaseClient
    type _NonClientProps = DataLoader.DataLoaderProps<NotAClient, never>;

    expectTypeOf<DataLoader.ExtractDatabase<BadClient>>().toBeNever();
    expectTypeOf<DataLoader.ExtractDatabase<BadPublicClient>>().toBeNever();
    expectTypeOf<DataLoader.ExtractDatabase<NotAClient>>().toBeNever();
  });
});

describe('fetchDataFromSupabase', () => {
  test('returns typed rows, not any', () => {
    const load = (client: Client) =>
      fetchDataFromSupabase({ client, table: 'tasks', select: 'id, name' });

    type Rows = Awaited<ReturnType<typeof load>>['data'];

    expectTypeOf<Rows>().not.toBeAny();
    expectTypeOf<Rows>().toEqualTypeOf<Array<{ id: number; name: string }>>();
  });

  test('where functions receive a typed builder', () => {
    type Where = NonNullable<
      DataLoader.DataLoaderProps<Client, 'tasks'>['where']
    >;
    type Builder =
      Extract<Where, (...args: never[]) => unknown> extends (
        query: infer Query,
      ) => unknown
        ? Query
        : never;

    expectTypeOf<Builder>().not.toBeAny();
    expectTypeOf<Builder>().toEqualTypeOf<
      DataLoader.QueryBuilder<Client, 'tasks'>
    >();
  });
});
