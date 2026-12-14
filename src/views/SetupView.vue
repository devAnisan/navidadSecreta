<template>
  <div class="card anim-pop">
    <h1 class="text-3xl font-bold">Falta conectar Firebase</h1>
    <p class="mt-2 text-lg">La app ya está lista, solo necesita las llaves de tu proyecto de Firebase:</p>
    <ol class="mt-4 list-decimal space-y-2 pl-6 text-lg">
      <li>Copia el archivo <code class="chip bg-white">.env.example</code> como <code class="chip bg-white">.env</code>.</li>
      <li>En la consola de Firebase abre <strong>Configuración del proyecto → Tus apps → Web</strong> y pega cada valor.</li>
      <li>Activa <strong>Authentication</strong> (Correo/contraseña y Google) y crea la base <strong>Firestore</strong>.</li>
      <li>Publica las reglas del archivo <code class="chip bg-white">firestore.rules</code>.</li>
      <li>Reinicia con <code class="chip bg-white">npm run dev</code>.</li>
    </ol>
  </div>
</template>
